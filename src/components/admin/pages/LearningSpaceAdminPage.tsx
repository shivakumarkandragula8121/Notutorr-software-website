import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen,
  Layers,
  Video,
  FileText,
  Zap,
  History,
  CheckSquare,
  ShieldCheck,
  BarChart3,
  Eye,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  RefreshCw,
  Save,
  ExternalLink,
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  CalendarCheck2,
  Clock,
  Award,
  X,
  FolderPlus,
  Library,
  GraduationCap,
} from 'lucide-react';
import { LearningSpaceService } from '../../../services/learningSpaceService';
import { learningSpaceCmsService } from '../../../services/learningSpaceCmsService';
import { apiClient } from '../../../services/apiClient';
import { getOptionalSubjectDetailedData, getSubjectDetailedData } from '../../../data/learningTopicsData';
import {
  MergedOptionalSubject,
  mergeOptionalSubjectsCatalog,
  toOptionalBackendId,
} from '../../../utils/optionalSubjectsCatalog';
import { LearningSpaceTrack, ResourceTypeKey } from '../../../types/learningSpace';
import { useAdminExam } from '../../../context/AdminExamContext';
import { ExamScope, matchesExamFilter } from '../../../types/examination';
import { APPSC_LEARNING_SPACE_SUBJECTS, TGPSC_LEARNING_SPACE_SUBJECTS } from '../../../data/learningSpaceExamCatalog';
import {
  LEARNING_SPACE_SUBJECTS,
  LearningSubjectNavItem,
  mergeLearningSpaceSubjects,
} from '../../views/NotutorrCoursesView';
import { LEARNING_SPACE_BANNER, LEARNING_SPACE_BANNER_PUBLIC } from '../../../assets';
import { adminService, ADMIN_SAVE_STATE_EVENT } from '../../../services/adminService';
import { VideoManager } from './learning-cms/VideoManager';
import { StudyMaterialWordEditor } from './learning-cms/StudyMaterialWordEditor';
import { RevisionNotesEditor } from './learning-cms/RevisionNotesEditor';
import { PyqMcqManagers } from './learning-cms/PyqMcqManagers';
import { AccessPolicyManager } from './learning-cms/AccessPolicyManager';
import { StudentViewPreview } from './learning-cms/StudentViewPreview';

type AdminLsTab =
  | 'learning-space'
  | 'materials'
  | 'videos'
  | 'revision-notes'
  | 'pyqs'
  | 'mcqs'
  | 'access-policies'
  | 'preview'
  | 'analytics';

export const LearningSpaceAdminPage: React.FC = () => {
  const { adminExam, adminExamLabel } = useAdminExam();
  const [activeTab, setActiveTab] = useState<AdminLsTab>('learning-space');
  const [bannerUrl] = useState<string>(
    () => adminService.getConfig().pageBanners?.courses || LEARNING_SPACE_BANNER
  );

  // Backend data
  const [backendSubjects, setBackendSubjects] = useState<any[]>([]);
  const [deletedSubjectIds, setDeletedSubjectIds] = useState<string[]>([]);
  const [hierarchy, setHierarchy] = useState<{
    papers: any[];
    subjects: any[];
    modules: any[];
    chapters: any[];
  }>({ papers: [], subjects: [], modules: [], chapters: [] });
  const [analytics, setAnalytics] = useState<{ totalLearners: number; subjects: any[] }>({
    totalLearners: 0,
    subjects: [],
  });

  // Active curriculum mode switch (Notutorr Study Material vs NCERT)
  const [activeTrack, setActiveTrack] = useState<LearningSpaceTrack>('study-material');

  // Selected subject inside Learning Space mirror layout
  const [activeSubject, setActiveSubject] = useState<LearningSubjectNavItem | null>(null);
  const [selectedOptionalId, setSelectedOptionalId] = useState<string>('');
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});
  const [subjectTree, setSubjectTree] = useState<any | null>(null);

  // Modals / inline editors
  const [showSubModal, setShowSubModal] = useState(false);
  const [subForm, setSubForm] = useState<any>({
    id: '',
    name: '',
    track: 'study-material' as LearningSpaceTrack,
    classRange: 'Class 6–12',
    paperName: 'General Studies',
    paperNumber: 'Paper I',
    paperCode: 'GS Paper 1',
    prelimsWeightageMarks: '15-20 Marks',
    mainsWeightageMarks: '25-35 Marks',
    estimatedHours: 30,
    description: '',
    isPublished: true,
  });

  const [showModModal, setShowModModal] = useState(false);
  const [modForm, setModForm] = useState({
    id: '',
    moduleNumber: '01',
    title: '',
    description: '',
    estimatedHours: 8,
  });

  const [showChapModal, setShowChapModal] = useState(false);
  const [chapTargetModuleId, setChapTargetModuleId] = useState<string>('');
  const [chapForm, setChapForm] = useState({
    id: '',
    chapterNumber: 1,
    title: '',
    subheading: '',
    estimatedMinutes: 45,
  });

  // CMS editors
  const [materials, setMaterials] = useState<any[]>([]);
  const [editingMaterial, setEditingMaterial] = useState<any | null>(null);
  const [revisionNotes, setRevisionNotes] = useState<any[]>([]);
  const [editingRevisionNote, setEditingRevisionNote] = useState<any | null>(null);

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const broadcastSync = () => {
    window.dispatchEvent(new Event('notutorr:learning_space_updated'));
    window.dispatchEvent(new Event('notutorr:admin_updated'));
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [subRes, hier] = await Promise.all([
        apiClient
          .get<{ success?: boolean; data?: any[]; deletedIds?: string[] }>('/learning-space/admin/subjects')
          .catch(() => null),
        learningSpaceCmsService.getHierarchy().catch(() => ({
          papers: [],
          subjects: [],
          modules: [],
          chapters: [],
        })),
      ]);
      if (subRes?.success) {
        setBackendSubjects(Array.isArray(subRes.data) ? subRes.data : []);
        setDeletedSubjectIds(Array.isArray(subRes.deletedIds) ? subRes.deletedIds : []);
      }
      if (hier) {
        setHierarchy(hier);
      }
    } finally {
      setLoading(false);
    }
  };

  const loadSubjectTree = async (
    subjectId: string,
    subjectMeta?: LearningSubjectNavItem,
    baseOptionalId?: string
  ) => {
    try {
      let tree = await LearningSpaceService.adminGetSubjectTree(subjectId);
      // Auto-seed built-in curriculum modules/chapters on first open so Admin can toggle/manage all existing chapters immediately
      if ((!tree || !Array.isArray(tree.modules) || tree.modules.length === 0) && subjectMeta && !subjectMeta.isCustom) {
        const isOpt = subjectMeta.track === 'optional' || subjectId.startsWith('opt-');
        const seedData =
          isOpt && baseOptionalId
            ? {
                ...getOptionalSubjectDetailedData(baseOptionalId),
                subjectId,
                subjectName: subjectMeta.name,
              }
            : getSubjectDetailedData(
                subjectMeta.id,
                subjectMeta.name,
                subjectMeta.paperCode,
                subjectMeta.weightage,
                subjectMeta.estimatedHours
              );
        if (seedData?.modules?.length > 0) {
          const resolvedTrack: LearningSpaceTrack = isOpt
            ? 'optional'
            : subjectMeta.track || (subjectMeta.id.startsWith('ncert-') ? 'ncert' : 'study-material');
          await apiClient
            .post('/learning-space/seed-if-empty', {
              subject: {
                ...seedData,
                subjectId,
                track: resolvedTrack,
                classRange: subjectMeta.classRange || '',
                paperName:
                  resolvedTrack === 'optional'
                    ? 'Optional Subject'
                    : resolvedTrack === 'ncert'
                    ? 'NCERT Foundation'
                    : subjectMeta.paperTag || 'General Studies',
                paperNumber: resolvedTrack === 'optional' ? 'Papers 1 & 2' : 'Paper I',
                prelimsWeightageMarks: subjectMeta.weightage || '15-20 Marks',
                mainsWeightageMarks: subjectMeta.weightage || '25-35 Marks',
                description: subjectMeta.description || '',
              },
            })
            .catch(() => {});
          tree = await LearningSpaceService.adminGetSubjectTree(subjectId);
          await loadAll();
        }
      }
      setSubjectTree(tree);
      if (tree?.modules?.length > 0) {
        setExpandedModules((prev) => {
          const next = { ...prev };
          for (const m of tree.modules) {
            if (next[m.id] === undefined) next[m.id] = true;
          }
          return next;
        });
      }
    } catch {
      setSubjectTree(null);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // Optional Subjects catalog merged from built-in OPTIONAL_SUBJECTS_LIST + backend `track === 'optional'` subjects
  const optionalSubjects = useMemo<MergedOptionalSubject[]>(
    () => mergeOptionalSubjectsCatalog(backendSubjects, deletedSubjectIds),
    [backendSubjects, deletedSubjectIds]
  );

  const isOptionalContainer = activeSubject?.id === 'optional-subjects';
  const activeOptionalSubject: MergedOptionalSubject | null = useMemo(() => {
    if (!isOptionalContainer) return null;
    if (optionalSubjects.length === 0) return null;
    return optionalSubjects.find((o) => o.id === selectedOptionalId) || optionalSubjects[0];
  }, [isOptionalContainer, optionalSubjects, selectedOptionalId]);

  // Effective subject managed by module/chapter/resource CRUD (points to selected optional subject when inside Optional Subjects)
  const effectiveSubject: LearningSubjectNavItem | null = useMemo(() => {
    if (!activeSubject) return null;
    if (isOptionalContainer) {
      if (!activeOptionalSubject) return null;
      return {
        ...activeSubject,
        id: activeOptionalSubject.id,
        name: activeOptionalSubject.name,
        paperCode: activeOptionalSubject.paperCode,
        paperTag: 'Optional Subject · Papers 1 & 2',
        track: 'optional',
        weightage: activeOptionalSubject.weightage,
        estimatedHours: activeOptionalSubject.estimatedHours,
        description: activeOptionalSubject.description,
        isCustom: activeOptionalSubject.isCustom,
      };
    }
    return activeSubject;
  }, [activeSubject, isOptionalContainer, activeOptionalSubject]);

  useEffect(() => {
    if (isOptionalContainer) {
      if (activeOptionalSubject && effectiveSubject) {
        if (selectedOptionalId !== activeOptionalSubject.id) {
          setSelectedOptionalId(activeOptionalSubject.id);
        }
        loadSubjectTree(activeOptionalSubject.id, effectiveSubject, activeOptionalSubject.baseOptionalId);
      } else {
        setSubjectTree(null);
      }
      return;
    }
    if (activeSubject?.id) {
      loadSubjectTree(activeSubject.id, activeSubject);
    } else {
      setSubjectTree(null);
    }
  }, [activeSubject?.id, activeOptionalSubject?.id]);

  useEffect(() => {
    if (activeTab === 'materials') {
      learningSpaceCmsService.listMaterials().then(setMaterials).catch(() => {});
    } else if (activeTab === 'revision-notes') {
      learningSpaceCmsService.listRevisionNotes().then(setRevisionNotes).catch(() => {});
    } else if (activeTab === 'analytics') {
      LearningSpaceService.adminGetAnalytics().then(setAnalytics).catch(() => {});
    }
  }, [activeTab]);

  // Exact merged subject list matching the student Learning Space (both tracks)
  const mergedSubjects = useMemo(() => {
    const baseMerged = mergeLearningSpaceSubjects(backendSubjects, deletedSubjectIds);
    const deletedSet = new Set(deletedSubjectIds);
    const extraExamDefaults =
      adminExam === 'APPSC_GROUP_1'
        ? APPSC_LEARNING_SPACE_SUBJECTS
        : adminExam === 'TGPSC_GROUP_1'
        ? TGPSC_LEARNING_SPACE_SUBJECTS
        : [];
    const seen = new Set(baseMerged.map((s) => s.id));
    const extras: LearningSubjectNavItem[] = extraExamDefaults
      .filter((def) => !deletedSet.has(def.id) && !seen.has(def.id))
      .map((def) => ({
        ...def,
        examScope: def.examScope || (adminExam === 'SHARED' ? 'SHARED' : adminExam),
      }));
    return [...baseMerged, ...extras];
  }, [backendSubjects, deletedSubjectIds, adminExam]);

  const studyMaterialSubjects = useMemo(
    () =>
      mergedSubjects.filter((s) => {
        if ((s.track || 'study-material') !== 'study-material') return false;
        const scope = (s.examScope || 'UPSC_CSE') as ExamScope;
        if (adminExam === 'SHARED') return scope === 'SHARED';
        if (adminExam === 'UPSC_CSE') return scope === 'UPSC_CSE' || scope === 'SHARED';
        return matchesExamFilter(scope, adminExam);
      }),
    [mergedSubjects, adminExam]
  );

  const ncertSubjects = useMemo(
    () => mergedSubjects.filter((s) => s.track === 'ncert'),
    [mergedSubjects]
  );

  const visibleTrackSubjects = activeTrack === 'ncert' ? ncertSubjects : studyMaterialSubjects;

  // Unified subjects array for CMS editors (labels NCERT & Optional subjects clearly)
  const cmsSubjects = useMemo(
    () => [
      ...mergedSubjects.map((s) => ({
        id: s.id,
        name: s.track === 'ncert' ? `[NCERT] ${s.name}` : s.name,
        paper_code: s.paperCode,
        paper_name: s.paperTag,
      })),
      ...optionalSubjects.map((o) => ({
        id: o.id,
        name: `[Optional] ${o.name}`,
        paper_code: o.paperCode,
        paper_name: 'Optional Subject',
      })),
    ],
    [mergedSubjects, optionalSubjects]
  );

  // Ensure a subject exists in backend before adding modules/chapters under it
  const ensureSubjectPersisted = async (subject: LearningSubjectNavItem) => {
    const exists = backendSubjects.some((b) => b.id === subject.id);
    if (!exists) {
      const resolvedTrack: LearningSpaceTrack =
        subject.track === 'optional' || subject.id.startsWith('opt-')
          ? 'optional'
          : subject.track || (subject.id.startsWith('ncert-') ? 'ncert' : 'study-material');
      await LearningSpaceService.adminSaveSubject({
        id: subject.id,
        name: subject.name,
        track: resolvedTrack,
        examScope: resolvedTrack === 'ncert' ? 'SHARED' : (subject.examScope || adminExam || 'UPSC_CSE'),
        classRange: subject.classRange || '',
        paperName:
          resolvedTrack === 'optional'
            ? 'Optional Subject'
            : resolvedTrack === 'ncert'
            ? 'NCERT Foundation'
            : subject.paperTag || 'General Studies',
        paperNumber: resolvedTrack === 'optional' ? 'Papers 1 & 2' : 'Paper I',
        paperCode:
          resolvedTrack === 'optional'
            ? 'Optional Papers 1 & 2'
            : subject.paperCode || 'GS Paper 1',
        prelimsWeightageMarks: subject.weightage || '15-20 Marks',
        mainsWeightageMarks: subject.weightage || '25-35 Marks',
        estimatedHours: subject.estimatedHours || 30,
        description: subject.description || '',
        isPublished: true,
      });
    }
  };

  const openAddSubjectModal = (trackOverride?: LearningSpaceTrack) => {
    const targetTrack = trackOverride || activeTrack;
    const isOpt = targetTrack === 'optional';
    setSubForm({
      id: '',
      name: '',
      track: targetTrack,
      examScope: targetTrack === 'ncert' ? 'SHARED' : adminExam,
      classRange: targetTrack === 'ncert' ? 'Class 6–12' : '',
      paperName: isOpt ? 'Optional Subject' : targetTrack === 'ncert' ? 'NCERT Foundation' : 'General Studies',
      paperNumber: isOpt ? 'Papers 1 & 2' : 'Paper I',
      paperCode: isOpt ? 'Optional Papers 1 & 2' : targetTrack === 'ncert' ? 'NCERT' : 'GS Paper 1',
      prelimsWeightageMarks: isOpt ? '500 Marks (250 + 250)' : '15-20 Marks',
      mainsWeightageMarks: isOpt ? '500 Marks (250 + 250)' : '25-35 Marks',
      estimatedHours: isOpt ? 90 : 30,
      description: '',
      isPublished: true,
    });
    setShowSubModal(true);
  };

  const openEditSubjectModal = (sub: LearningSubjectNavItem, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const backendMatch = backendSubjects.find((b) => b.id === sub.id);
    const resolvedTrack: LearningSpaceTrack =
      backendMatch?.track ||
      sub.track ||
      (sub.id.startsWith('opt-') ? 'optional' : sub.id.startsWith('ncert-') ? 'ncert' : 'study-material');
    setSubForm({
      id: sub.id,
      name: sub.name,
      track: resolvedTrack,
      examScope:
        backendMatch?.examScope ||
        sub.examScope ||
        (resolvedTrack === 'ncert' ? 'SHARED' : adminExam || 'UPSC_CSE'),
      classRange: backendMatch?.classRange || sub.classRange || (resolvedTrack === 'ncert' ? 'Class 6–12' : ''),
      paperName:
        backendMatch?.paperName ||
        (resolvedTrack === 'optional'
          ? 'Optional Subject'
          : resolvedTrack === 'ncert'
          ? 'NCERT Foundation'
          : 'General Studies'),
      paperNumber: backendMatch?.paperNumber || (resolvedTrack === 'optional' ? 'Papers 1 & 2' : 'Paper I'),
      paperCode: sub.paperCode || (resolvedTrack === 'optional' ? 'Optional Papers 1 & 2' : 'GS Paper 1'),
      prelimsWeightageMarks: backendMatch?.prelimsWeightageMarks || sub.weightage || '15-20 Marks',
      mainsWeightageMarks: backendMatch?.mainsWeightageMarks || sub.weightage || '25-35 Marks',
      estimatedHours: sub.estimatedHours || (resolvedTrack === 'optional' ? 90 : 30),
      description: sub.description || '',
      isPublished: backendMatch ? backendMatch.isPublished !== false : true,
    });
    setShowSubModal(true);
  };

  const handleSaveSubject = async () => {
    if (!subForm.name?.trim()) return notify('Subject name is required.');
    try {
      const trackVal: LearningSpaceTrack =
        subForm.track === 'optional'
          ? 'optional'
          : subForm.track === 'ncert'
          ? 'ncert'
          : 'study-material';
      const rawSlug = subForm.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const generatedSlug =
        trackVal === 'optional'
          ? toOptionalBackendId(rawSlug || `${Date.now()}`)
          : trackVal === 'ncert'
          ? (rawSlug.startsWith('ncert-') ? rawSlug : `ncert-${rawSlug || Date.now()}`)
          : rawSlug || `sub-${Date.now()}`;
      const slug = subForm.id || generatedSlug;
      await LearningSpaceService.adminSaveSubject({
        ...subForm,
        id: slug,
        track: trackVal,
        classRange: trackVal === 'ncert' ? (subForm.classRange || 'Class 6–12') : '',
        name: subForm.name.trim(),
        metadata: trackVal === 'optional' ? { shortName: subForm.name.trim() } : undefined,
      });
      setShowSubModal(false);
      await loadAll();
      if (trackVal === 'optional') {
        setSelectedOptionalId(slug);
        await loadSubjectTree(slug);
      } else if (activeSubject && activeSubject.id === slug) {
        setActiveSubject((prev) =>
          prev
            ? {
                ...prev,
                name: subForm.name.trim(),
                paperCode: subForm.paperCode,
                track: trackVal,
                classRange: trackVal === 'ncert' ? subForm.classRange || 'Class 6–12' : '',
              }
            : null
        );
        await loadSubjectTree(slug);
      }
      broadcastSync();
      notify(
        `"${subForm.name.trim()}" saved & synced to ${
          trackVal === 'optional' ? 'Optional Subjects' : trackVal === 'ncert' ? 'NCERT' : 'Study Material'
        } Learning Space!`
      );
    } catch (e: any) {
      notify(e?.message || 'Failed to save subject.');
    }
  };

  const handleDeleteOptionalSubject = async (opt: MergedOptionalSubject) => {
    if (
      !confirm(
        `Delete Optional Subject "${opt.name}"? This will remove its modules/chapters and hide it from Student Learning Space.`
      )
    ) {
      return;
    }
    try {
      await LearningSpaceService.adminDeleteSubject(opt.id);
      const remaining = optionalSubjects.filter((o) => o.id !== opt.id);
      setSelectedOptionalId(remaining[0]?.id || '');
      await loadAll();
      broadcastSync();
      notify(`Optional subject "${opt.name}" removed.`);
    } catch (e: any) {
      notify(e?.message || 'Failed to delete optional subject.');
    }
  };

  const handleDeleteSubject = async (sub: LearningSubjectNavItem, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!confirm(`Remove "${sub.name}" from Learning Space? This will also hide it from Student Learning Space.`)) {
      return;
    }
    try {
      await LearningSpaceService.adminDeleteSubject(sub.id);
      if (activeSubject?.id === sub.id) setActiveSubject(null);
      await loadAll();
      broadcastSync();
      notify(`"${sub.name}" removed from Learning Space.`);
    } catch (e: any) {
      notify(e?.message || 'Failed to remove subject.');
    }
  };

  const openAddModuleModal = () => {
    const existingCount = subjectTree?.modules?.length || 0;
    setModForm({
      id: '',
      moduleNumber: String(existingCount + 1).padStart(2, '0'),
      title: '',
      description: '',
      estimatedHours: 8,
    });
    setShowModModal(true);
  };

  const handleSaveModule = async () => {
    if (!effectiveSubject || !modForm.title.trim()) return notify('Module title is required.');
    try {
      await ensureSubjectPersisted(effectiveSubject);
      await LearningSpaceService.adminSaveModule({
        ...modForm,
        subjectId: effectiveSubject.id,
        sortOrder: subjectTree?.modules?.length || 0,
      });
      setShowModModal(false);
      await loadAll();
      await loadSubjectTree(effectiveSubject.id, effectiveSubject, activeOptionalSubject?.baseOptionalId);
      broadcastSync();
      notify(`Module "${modForm.title.trim()}" saved!`);
    } catch (e: any) {
      notify(e?.message || 'Failed to save module.');
    }
  };

  const handleDeleteModule = async (modId: string, title: string) => {
    if (!effectiveSubject || !confirm(`Delete module "${title}" and its chapters?`)) return;
    try {
      await LearningSpaceService.adminDeleteModule(modId);
      await loadAll();
      await loadSubjectTree(effectiveSubject.id, effectiveSubject, activeOptionalSubject?.baseOptionalId);
      broadcastSync();
      notify('Module deleted.');
    } catch (e: any) {
      notify(e?.message || 'Failed to delete module.');
    }
  };

  const openAddChapterModal = (moduleId: string, existingCount: number) => {
    setChapTargetModuleId(moduleId);
    setChapForm({
      id: '',
      chapterNumber: existingCount + 1,
      title: '',
      subheading: '',
      estimatedMinutes: 45,
    });
    setShowChapModal(true);
  };

  const handleSaveChapter = async () => {
    if (!effectiveSubject || !chapTargetModuleId || !chapForm.title.trim()) {
      return notify('Chapter title is required.');
    }
    try {
      await ensureSubjectPersisted(effectiveSubject);
      await LearningSpaceService.adminSaveChapter({
        ...chapForm,
        subjectId: effectiveSubject.id,
        moduleId: chapTargetModuleId,
        sortOrder: Math.max(0, Number(chapForm.chapterNumber || 1) - 1),
      });
      setShowChapModal(false);
      await loadAll();
      await loadSubjectTree(effectiveSubject.id, effectiveSubject, activeOptionalSubject?.baseOptionalId);
      broadcastSync();
      notify(`Chapter "${chapForm.title.trim()}" saved!`);
    } catch (e: any) {
      notify(e?.message || 'Failed to save chapter.');
    }
  };

  const handleDeleteChapter = async (chapId: string, title: string) => {
    if (!effectiveSubject || !confirm(`Delete chapter "${title}"?`)) return;
    try {
      await LearningSpaceService.adminDeleteChapter(chapId);
      await loadAll();
      await loadSubjectTree(effectiveSubject.id, effectiveSubject, activeOptionalSubject?.baseOptionalId);
      broadcastSync();
      notify('Chapter deleted.');
    } catch (e: any) {
      notify(e?.message || 'Failed to delete chapter.');
    }
  };

  const handleToggleSubjectResource = async (resourceType: ResourceTypeKey) => {
    if (!effectiveSubject) return;
    const currentToggles = subjectTree?.resourceToggles || {
      video: true,
      notes: true,
      'revision-notes': true,
      pyqs: true,
      mcqs: true,
    };
    const nextVal = !(currentToggles[resourceType] !== false);
    const nextMap = { ...currentToggles, [resourceType]: nextVal };

    setSubjectTree((prev: any) => (prev ? { ...prev, resourceToggles: nextMap } : prev));
    window.dispatchEvent(
      new CustomEvent(ADMIN_SAVE_STATE_EVENT, { detail: { state: 'saving', message: 'Updating subject toggle...' } })
    );
    try {
      await ensureSubjectPersisted(effectiveSubject);
      await LearningSpaceService.adminUpdateSubjectToggles(effectiveSubject.id, { [resourceType]: nextVal });
      broadcastSync();
      window.dispatchEvent(
        new CustomEvent(ADMIN_SAVE_STATE_EVENT, {
          detail: { state: 'saved', message: `${effectiveSubject.name}: ${resourceType} turned ${nextVal ? 'ON' : 'OFF'} ✓` },
        })
      );
    } catch (e: any) {
      window.dispatchEvent(
        new CustomEvent(ADMIN_SAVE_STATE_EVENT, { detail: { state: 'error', message: e?.message || 'Toggle failed' } })
      );
    }
  };

  const handleToggleChapterResource = async (chapterId: string, resourceType: ResourceTypeKey) => {
    if (!activeSubject) return;
    let nextVal = true;
    setSubjectTree((prev: any) => {
      if (!prev) return prev;
      return {
        ...prev,
        modules: (prev.modules || []).map((m: any) => ({
          ...m,
          chapters: (m.chapters || []).map((c: any) => {
            if (c.id !== chapterId) return c;
            const cur = c.resourceToggles || {
              video: true,
              notes: true,
              'revision-notes': true,
              pyqs: true,
              mcqs: true,
            };
            nextVal = !(cur[resourceType] !== false);
            return {
              ...c,
              resourceToggles: { ...cur, [resourceType]: nextVal },
            };
          }),
        })),
      };
    });

    window.dispatchEvent(
      new CustomEvent(ADMIN_SAVE_STATE_EVENT, { detail: { state: 'saving', message: 'Updating chapter toggle...' } })
    );
    try {
      await LearningSpaceService.adminUpdateChapterToggles(chapterId, { [resourceType]: nextVal });
      broadcastSync();
      window.dispatchEvent(
        new CustomEvent(ADMIN_SAVE_STATE_EVENT, {
          detail: { state: 'saved', message: `Chapter ${resourceType} turned ${nextVal ? 'ON' : 'OFF'} ✓` },
        })
      );
    } catch (e: any) {
      window.dispatchEvent(
        new CustomEvent(ADMIN_SAVE_STATE_EVENT, { detail: { state: 'error', message: e?.message || 'Toggle failed' } })
      );
    }
  };

  // Direct resource editor launcher from any chapter row
  const openChapterResourceEditor = (
    resourceType: 'video' | 'notes' | 'revision-notes' | 'pyqs' | 'mcqs',
    subjectId: string,
    moduleId: string,
    chapterId: string,
    chapterTitle: string
  ) => {
    if (resourceType === 'notes') {
      setEditingMaterial({
        subject_id: subjectId,
        module_id: moduleId,
        chapter_id: chapterId,
        title: `${chapterTitle} — Study Material`,
      });
      setActiveTab('materials');
    } else if (resourceType === 'revision-notes') {
      setEditingRevisionNote({
        subject_id: subjectId,
        module_id: moduleId,
        chapter_id: chapterId,
        title: `${chapterTitle} — Quick Revision Notes`,
      });
      setActiveTab('revision-notes');
    } else if (resourceType === 'video') {
      setActiveTab('videos');
    } else if (resourceType === 'pyqs') {
      setActiveTab('pyqs');
    } else if (resourceType === 'mcqs') {
      setActiveTab('mcqs');
    }
  };

  const openLiveLearningSpace = () => {
    window.open('/app', '_blank', 'noopener,noreferrer');
  };

  const TABS: { id: AdminLsTab; label: string; icon: React.ReactNode }[] = [
    { id: 'learning-space', label: 'Learning Space', icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: 'materials', label: 'Study Material', icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'videos', label: 'Video Lectures', icon: <Video className="w-3.5 h-3.5" /> },
    { id: 'revision-notes', label: 'Revision Notes', icon: <Zap className="w-3.5 h-3.5" /> },
    { id: 'pyqs', label: 'PYQs', icon: <History className="w-3.5 h-3.5" /> },
    { id: 'mcqs', label: 'MCQs', icon: <CheckSquare className="w-3.5 h-3.5" /> },
    { id: 'access-policies', label: 'Access Control', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
    { id: 'preview', label: 'Student Preview', icon: <Eye className="w-3.5 h-3.5" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-3.5 h-3.5" /> },
  ];

  const subjectModules = subjectTree?.modules || [];

  return (
    <div className="space-y-4">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-xl flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4" />
          {toast}
        </div>
      )}

      {/* Top Navigation & Quick Access Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#101622] border border-[#223047] rounded-2xl px-4 py-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setActiveTab(t.id);
                if (t.id !== 'materials') setEditingMaterial(null);
                if (t.id !== 'revision-notes') setEditingRevisionNote(null);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === t.id
                  ? 'bg-[#3294FF] text-white shadow-sm'
                  : 'text-[#A6B1C2] hover:text-white hover:bg-[#1A2436]'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={openLiveLearningSpace}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold transition-colors cursor-pointer"
            title="Open Student Learning Space in a new tab"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open Live Learning Space
          </button>
          <button
            onClick={loadAll}
            className="p-2 rounded-xl bg-[#172235] border border-[#293A52] text-[#A6B1C2] hover:text-white cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* =====================================================================
          TAB 1: LEARNING SPACE MIRROR LAYOUT (EXACT STUDENT STRUCTURE)
         ===================================================================== */}
      {activeTab === 'learning-space' && !activeSubject && (
        <div className="rounded-2xl overflow-hidden border border-[#293A52] bg-[#080C13] shadow-xl">
          {/* 1. COMPACT TOP HERO BANNER — MATCHES STUDENT LEARNING SPACE */}
          <section className="w-full relative h-[135px] sm:h-[145px] overflow-hidden border-b border-[#293A52] bg-[#141B26]">
            <img
              src={bannerUrl}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = LEARNING_SPACE_BANNER_PUBLIC;
              }}
              alt="Learning Space Management Banner"
              className="w-full h-full object-cover object-center opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#080C13] via-[#101319]/65 to-transparent flex flex-col items-center justify-center text-center p-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#141B26]/90 backdrop-blur-md text-[#3294FF] text-[11px] font-bold mb-1.5 border border-[#293A52]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <CalendarCheck2 className="w-3 h-3 text-[#3294FF]" />
                <span>
                  {adminExamLabel} · Learning Space Management ({studyMaterialSubjects.length} Study Material · {ncertSubjects.length} NCERT)
                </span>
              </div>
              <h1 className="font-playfair text-2xl sm:text-3xl font-black text-[#F4F7FC] drop-shadow-md tracking-tight">
                Learning Space
              </h1>
              <p className="text-[11px] sm:text-xs text-[#A6B1C2] font-medium max-w-lg mt-0.5">
                Switch between Notutorr Study Material & NCERT subjects to manage Modules, Chapters & Resources.
              </p>
            </div>

            {/* Top-right Add Subject CTA */}
            <div className="absolute top-3 right-3 flex items-center gap-2">
              <button
                onClick={() => openAddSubjectModal(activeTrack)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#3294FF] hover:bg-[#1E7CE8] text-white text-xs font-bold shadow-lg cursor-pointer transition-all"
              >
                <Plus className="w-4 h-4" />
                {activeTrack === 'ncert' ? 'Add NCERT Subject' : 'Add Subject'}
              </button>
            </div>
          </section>

          {/* 1B. TWO-MODE SWITCH BAR IN ADMIN MIRROR */}
          <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#101622] border border-[#223047] rounded-2xl p-2">
              <div className="inline-flex items-center p-1 rounded-xl bg-[#0A0F18] border border-[#1E2B40] gap-1">
                <button
                  type="button"
                  onClick={() => setActiveTrack('study-material')}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTrack === 'study-material'
                      ? 'bg-[#1677F8] text-white shadow-sm'
                      : 'text-[#A6B1C2] hover:text-white hover:bg-[#141D2E]'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Notutorr Study Material</span>
                  <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${
                    activeTrack === 'study-material' ? 'bg-white/20 text-white' : 'bg-[#172235] text-[#8E9BB0]'
                  }`}>
                    {studyMaterialSubjects.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTrack('ncert')}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTrack === 'ncert'
                      ? 'bg-[#1677F8] text-white shadow-sm'
                      : 'text-[#A6B1C2] hover:text-white hover:bg-[#141D2E]'
                  }`}
                >
                  <Library className="w-3.5 h-3.5" />
                  <span>NCERT</span>
                  <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${
                    activeTrack === 'ncert' ? 'bg-white/20 text-white' : 'bg-[#172235] text-[#8E9BB0]'
                  }`}>
                    {ncertSubjects.length}
                  </span>
                </button>
              </div>
              <div className="text-[11px] text-[#8E9BB0] px-2">
                Showing <span className="text-white font-bold">{visibleTrackSubjects.length}</span>{' '}
                {activeTrack === 'ncert' ? 'NCERT Foundation' : 'Notutorr Study Material'} subjects
              </div>
            </div>
          </div>

          {/* 2. EXACT SUBJECT CARDS GRID (MATCHES STUDENT LEARNING SPACE FOR ACTIVE MODE) */}
          <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-4">
            <div className={`grid gap-2.5 lg:gap-3 ${
              activeTrack === 'ncert'
                ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
                : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'
            }`}>
              {visibleTrackSubjects.map((item) => {
                const Icon = item.icon;
                const modCount = hierarchy.modules.filter((m) => m.subject_id === item.id).length;
                const chapCount = hierarchy.chapters.filter((c) => c.subject_id === item.id).length;
                return (
                  <div
                    key={item.id}
                    onClick={() => setActiveSubject(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setActiveSubject(item);
                    }}
                    title={`Manage ${item.name}`}
                    className="group relative flex items-center gap-2.5 px-3 py-2.5 rounded-[14px] bg-[#172235] border border-[#293A52] shadow-sm hover:border-[#3294FF]/70 hover:bg-[#1B293D] hover:scale-[1.015] transition-all duration-150 cursor-pointer text-left min-w-0"
                  >
                    <div className="w-8 h-8 rounded-xl bg-[#141B26] border border-[#293A52] text-[#3294FF] flex items-center justify-center shrink-0 shadow-sm group-hover:border-[#1677F8] transition-all">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1 pr-6">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <div className="text-xs font-bold text-[#F4F7FC] group-hover:text-[#3294FF] transition-colors tracking-tight truncate">
                          {item.name}
                        </div>
                      </div>
                      <div className="text-[10px] text-[#8E9BB0] truncate">
                        {item.track === 'ncert' && item.classRange ? `${item.classRange} · ` : ''}
                        {item.paperCode}
                        {modCount > 0 || chapCount > 0 ? ` · ${modCount}M · ${chapCount}C` : ''}
                      </div>
                    </div>

                    {/* Quick Edit / Delete Hover Controls */}
                    <div className="absolute right-1.5 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 flex items-center gap-0.5 transition-opacity bg-[#141B26]/95 rounded-lg p-0.5 border border-[#293A52]">
                      <button
                        type="button"
                        onClick={(e) => openEditSubjectModal(item, e)}
                        className="p-1 text-[#A6B1C2] hover:text-[#3294FF] rounded cursor-pointer"
                        title="Edit Subject"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteSubject(item, e)}
                        className="p-1 text-[#A6B1C2] hover:text-rose-400 rounded cursor-pointer"
                        title="Remove Subject"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Add New Subject Card right inside the grid */}
              <button
                type="button"
                onClick={() => openAddSubjectModal(activeTrack)}
                className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-[14px] border border-dashed border-[#3294FF]/50 bg-[#141B26]/60 hover:bg-[#172235] hover:border-[#3294FF] text-[#3294FF] text-xs font-bold transition-all cursor-pointer min-h-[54px]"
              >
                <Plus className="w-4 h-4" />
                {activeTrack === 'ncert' ? 'Add NCERT Subject' : 'Add Subject'}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* =====================================================================
          INSIDE-SUBJECT MANAGEMENT VIEW (MIRRORS LearningSubjectDetailView)
         ===================================================================== */}
      {activeTab === 'learning-space' && activeSubject && (
        <div className="rounded-2xl overflow-hidden border border-[#293A52] bg-[#080C13] shadow-xl">
          {/* Subject Header Bar */}
          <div className="bg-[#141B26] border-b border-[#293A52] px-5 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setActiveSubject(null)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#172235] hover:bg-[#1E2D45] border border-[#293A52] text-xs font-bold text-[#F4F7FC] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                All Subjects
              </button>
              <div className="w-10 h-10 rounded-xl bg-[#172235] border border-[#293A52] text-[#3294FF] flex items-center justify-center shrink-0">
                <activeSubject.icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg font-black text-[#F4F7FC] truncate">
                    {isOptionalContainer && activeOptionalSubject
                      ? `Optional Subjects · ${activeOptionalSubject.shortName || activeOptionalSubject.name}`
                      : activeSubject.name}
                  </h2>
                  {activeSubject.track === 'ncert' && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/35 text-[10px] font-bold">
                      NCERT{activeSubject.classRange ? ` · ${activeSubject.classRange}` : ''}
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-full bg-[#3294FF]/15 text-[#3294FF] border border-[#3294FF]/30 text-[10px] font-bold">
                    {effectiveSubject?.paperCode || activeSubject.paperCode}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-[#A6B1C2] mt-0.5">
                  <span className="flex items-center gap-1">
                    <Award className="w-3 h-3 text-amber-400" />
                    {effectiveSubject?.weightage || activeSubject.weightage}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#3294FF]" />
                    {effectiveSubject?.estimatedHours || activeSubject.estimatedHours} hrs
                  </span>
                  <span>
                    {subjectModules.length} Modules ·{' '}
                    {subjectModules.reduce((acc: number, m: any) => acc + (m.chapters?.length || 0), 0)} Chapters
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {isOptionalContainer ? (
                <>
                  <button
                    type="button"
                    onClick={() => openAddSubjectModal('optional')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-xs font-bold text-amber-300 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Optional Subject
                  </button>
                  {activeOptionalSubject && effectiveSubject && (
                    <>
                      <button
                        type="button"
                        onClick={() => openEditSubjectModal(effectiveSubject)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#172235] hover:bg-[#1E2D45] border border-[#293A52] text-xs font-bold text-[#F4F7FC] cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        Edit Optional
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteOptionalSubject(activeOptionalSubject)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-xs font-bold text-rose-300 cursor-pointer"
                        title={`Delete ${activeOptionalSubject.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => openEditSubjectModal(activeSubject)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#172235] hover:bg-[#1E2D45] border border-[#293A52] text-xs font-bold text-[#F4F7FC] cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  Edit Subject
                </button>
              )}
              {(!isOptionalContainer || activeOptionalSubject) && (
                <button
                  type="button"
                  onClick={openAddModuleModal}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#3294FF] hover:bg-[#1E7CE8] text-white text-xs font-bold shadow-sm cursor-pointer"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                  Add Module
                </button>
              )}
            </div>
          </div>

          {/* OPTIONAL SUBJECT SELECTOR & QUICK SWITCHER BAR */}
          {isOptionalContainer && (
            <div className="bg-[#0B1220] border-b border-[#223047] px-5 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
                  <GraduationCap className="w-4 h-4" />
                  Select Optional Subject ({optionalSubjects.length}):
                </span>
                <select
                  value={activeOptionalSubject?.id || ''}
                  onChange={(e) => setSelectedOptionalId(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-[#141F33] border border-amber-500/40 text-xs font-bold text-white outline-none focus:border-amber-400 cursor-pointer min-w-[220px]"
                >
                  {optionalSubjects.length === 0 ? (
                    <option value="">No Optional Subjects — click Add Optional Subject</option>
                  ) : (
                    optionalSubjects.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              {optionalSubjects.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  {optionalSubjects.map((opt) => {
                    const isSelected = activeOptionalSubject?.id === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedOptionalId(opt.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500/20 border-amber-400/60 text-amber-200 shadow-xs'
                            : 'bg-[#141B26] border-[#26354D] text-[#A6B1C2] hover:text-white hover:border-[#3A4F70]'
                        }`}
                      >
                        {opt.shortName || opt.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* MASTER SUBJECT RESOURCE ON/OFF SWITCHES BAR */}
          <div className="bg-[#0E1523] border-b border-[#223047] px-5 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-bold text-[#A6B1C2]">
              Master Subject Controls <span className="text-[11px] font-normal text-[#6E7C94]">(Applies to all chapters in {effectiveSubject?.name || activeSubject.name})</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { key: 'video', label: 'Video Lectures', icon: Video },
                  { key: 'notes', label: 'Study Material', icon: FileText },
                  { key: 'revision-notes', label: 'Revision Notes', icon: Zap },
                  { key: 'pyqs', label: 'PYQs', icon: History },
                  { key: 'mcqs', label: 'MCQs', icon: CheckSquare },
                ] as const
              ).map((item) => {
                const isOn = subjectTree?.resourceToggles?.[item.key] !== false;
                const IconComp = item.icon;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleToggleSubjectResource(item.key)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      isOn
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25'
                        : 'bg-[#172235] border-rose-500/35 text-[#8E9BB0] hover:border-rose-400'
                    }`}
                    title={`Master switch: Turn ${isOn ? 'OFF' : 'ON'} ${item.label} for entire subject`}
                  >
                    <IconComp className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                    <span
                      className={`inline-flex items-center w-8 h-4 rounded-full p-0.5 transition-colors ${
                        isOn ? 'bg-emerald-500 justify-end' : 'bg-slate-600 justify-start'
                      }`}
                    >
                      <span className="w-3 h-3 rounded-full bg-white shadow-xs" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Modules & Chapters Accordion List (Matches Student LearningSubjectDetailView) */}
          <div className="p-5 space-y-3">
            {subjectModules.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#293A52] bg-[#101622] p-10 text-center">
                <Layers className="w-10 h-10 text-[#3294FF]/60 mx-auto mb-3" />
                <h3 className="text-sm font-bold text-[#F4F7FC]">
                  No Modules added yet for {effectiveSubject?.name || activeSubject.name}
                </h3>
                <p className="text-xs text-[#8E9BB0] mt-1 max-w-md mx-auto">
                  Add your first Module (e.g. Module 01: Foundations), then add Chapters and upload Study Material, Videos, Revision Notes, PYQs, or MCQs.
                </p>
                <button
                  type="button"
                  onClick={openAddModuleModal}
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3294FF] hover:bg-[#1E7CE8] text-white text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Create First Module
                </button>
              </div>
            ) : (
              subjectModules.map((mod: any) => {
                const isExpanded = expandedModules[mod.id] !== false;
                const chapters = mod.chapters || [];
                return (
                  <div
                    key={mod.id}
                    className="rounded-2xl border border-[#293A52] bg-[#111927] overflow-hidden"
                  >
                    {/* Module Accordion Header */}
                    <div
                      onClick={() =>
                        setExpandedModules((prev) => ({ ...prev, [mod.id]: !isExpanded }))
                      }
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 bg-[#172235] hover:bg-[#1B293D] cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 text-[#3294FF] shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-[#8E9BB0] shrink-0" />
                        )}
                        <span className="px-2 py-0.5 rounded-lg bg-[#3294FF]/15 text-[#3294FF] border border-[#3294FF]/30 text-[11px] font-black">
                          Module {mod.moduleNumber || '01'}
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[#F4F7FC] truncate">{mod.title}</h3>
                          {mod.description && (
                            <p className="text-[11px] text-[#8E9BB0] truncate">{mod.description}</p>
                          )}
                        </div>
                      </div>

                      <div
                        className="flex items-center gap-2 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span className="text-[11px] text-[#8E9BB0] font-semibold">
                          {chapters.length} Chapters · {mod.estimatedHours || 8} hrs
                        </span>
                        <button
                          type="button"
                          onClick={() => openAddChapterModal(mod.id, chapters.length)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#3294FF]/20 hover:bg-[#3294FF]/30 border border-[#3294FF]/40 text-[#60B0FF] text-[11px] font-bold cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          Add Chapter
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setModForm({
                              id: mod.id,
                              moduleNumber: mod.moduleNumber || '01',
                              title: mod.title,
                              description: mod.description || '',
                              estimatedHours: mod.estimatedHours || 8,
                            });
                            setShowModModal(true);
                          }}
                          className="p-1.5 rounded-lg text-[#A6B1C2] hover:text-[#3294FF] hover:bg-[#141B26] cursor-pointer"
                          title="Edit Module"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteModule(mod.id, mod.title)}
                          className="p-1.5 rounded-lg text-[#A6B1C2] hover:text-rose-400 hover:bg-[#141B26] cursor-pointer"
                          title="Delete Module"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Chapter Rows */}
                    {isExpanded && (
                      <div className="divide-y divide-[#223047]">
                        {chapters.length === 0 ? (
                          <div className="px-5 py-4 text-xs text-[#8E9BB0] flex items-center justify-between">
                            <span>No chapters inside this module yet.</span>
                            <button
                              type="button"
                              onClick={() => openAddChapterModal(mod.id, 0)}
                              className="text-[#3294FF] font-bold hover:underline cursor-pointer"
                            >
                              + Add Chapter
                            </button>
                          </div>
                        ) : (
                          chapters.map((ch: any, idx: number) => {
                            const res = ch.resources || {};
                            return (
                              <div
                                key={ch.id}
                                className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 hover:bg-[#152033]/60 transition-colors"
                              >
                                <div className="flex items-center gap-3 min-w-0 flex-1">
                                  <span className="w-6 h-6 rounded-lg bg-[#172235] border border-[#293A52] text-[11px] font-bold text-[#A6B1C2] flex items-center justify-center shrink-0">
                                    {ch.chapterNumber || idx + 1}
                                  </span>
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold text-[#F4F7FC] truncate">
                                      {ch.title}
                                    </div>
                                    {ch.subheading && (
                                      <div className="text-[11px] text-[#8E9BB0] truncate">
                                        {ch.subheading}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* 5 Student Resource Buttons + Per-Chapter ON/OFF Switch */}
                                <div className="flex flex-wrap items-center gap-2">
                                  {(
                                    [
                                      { key: 'video', label: 'Video', icon: Video },
                                      { key: 'notes', label: 'Study Material', icon: FileText },
                                      { key: 'revision-notes', label: 'Revision', icon: Zap },
                                      { key: 'pyqs', label: 'PYQs', icon: History },
                                      { key: 'mcqs', label: 'MCQs', icon: CheckSquare },
                                    ] as const
                                  ).map((btn) => {
                                    const hasContent = Boolean(res[btn.key]?.isAvailable);
                                    const masterOn = subjectTree?.resourceToggles?.[btn.key] !== false;
                                    const chapOn = ch.resourceToggles?.[btn.key] !== false;
                                    const effectiveOn = masterOn && chapOn;
                                    const BtnIcon = btn.icon;
                                    return (
                                      <div
                                        key={btn.key}
                                        className={`inline-flex items-center rounded-xl border overflow-hidden transition-all ${
                                          !effectiveOn
                                            ? 'bg-[#0E1523] border-[#223047] opacity-65'
                                            : hasContent
                                            ? 'bg-emerald-500/15 border-emerald-500/40'
                                            : 'bg-[#172235] border-[#293A52]'
                                        }`}
                                      >
                                        <button
                                          type="button"
                                          onClick={() =>
                                            openChapterResourceEditor(
                                              btn.key,
                                              effectiveSubject?.id || activeSubject.id,
                                              mod.id,
                                              ch.id,
                                              ch.title
                                            )
                                          }
                                          className={`flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                                            hasContent && effectiveOn
                                              ? 'text-emerald-300 hover:bg-emerald-500/20'
                                              : effectiveOn
                                              ? 'text-[#CBD5E1] hover:text-white hover:bg-[#1E2D45]'
                                              : 'text-[#64748B] line-through'
                                          }`}
                                          title={`Upload / Edit ${btn.label} for ${ch.title}`}
                                        >
                                          <BtnIcon className="w-3 h-3" />
                                          <span>{btn.label}</span>
                                        </button>

                                        <button
                                          type="button"
                                          onClick={() => handleToggleChapterResource(ch.id, btn.key)}
                                          title={
                                            !masterOn
                                              ? `${btn.label} is turned OFF by Master Subject switch`
                                              : `Turn ${chapOn ? 'OFF' : 'ON'} ${btn.label} for this chapter`
                                          }
                                          className={`px-1.5 py-1 border-l border-[#293A52]/80 flex items-center cursor-pointer ${
                                            !masterOn ? 'bg-rose-950/40' : 'hover:bg-[#1E2D45]'
                                          }`}
                                        >
                                          <span
                                            className={`inline-flex items-center w-6 h-3.5 rounded-full p-0.5 transition-colors ${
                                              effectiveOn
                                                ? 'bg-emerald-500 justify-end'
                                                : !masterOn
                                                ? 'bg-rose-700 justify-start'
                                                : 'bg-slate-600 justify-start'
                                            }`}
                                          >
                                            <span className="w-2.5 h-2.5 rounded-full bg-white shadow-xs" />
                                          </span>
                                        </button>
                                      </div>
                                    );
                                  })}

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setChapTargetModuleId(mod.id);
                                      setChapForm({
                                        id: ch.id,
                                        chapterNumber: Number(ch.chapterNumber || idx + 1),
                                        title: ch.title,
                                        subheading: ch.subheading || '',
                                        estimatedMinutes: ch.estimatedMinutes || 45,
                                      });
                                      setShowChapModal(true);
                                    }}
                                    className="p-1.5 rounded-lg text-[#8E9BB0] hover:text-[#3294FF] cursor-pointer"
                                    title="Edit Chapter"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteChapter(ch.id, ch.title)}
                                    className="p-1.5 rounded-lg text-[#8E9BB0] hover:text-rose-400 cursor-pointer"
                                    title="Delete Chapter"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          CMS RESOURCE TABS (STUDY MATERIAL, VIDEOS, REVISION, PYQS, MCQS, ETC.)
         ===================================================================== */}
      {activeTab === 'materials' && (
        <div className="bg-[#101622] border border-[#223047] rounded-2xl p-5">
          {editingMaterial ? (
            <StudyMaterialWordEditor
              initialDoc={editingMaterial}
              subjects={cmsSubjects}
              modules={hierarchy.modules}
              chapters={hierarchy.chapters}
              onSaved={() => {
                setEditingMaterial(null);
                learningSpaceCmsService.listMaterials().then(setMaterials).catch(() => {});
                if (activeSubject?.id) loadSubjectTree(activeSubject.id);
                broadcastSync();
                notify('Study Material saved & synced!');
              }}
              onCancel={() => setEditingMaterial(null)}
            />
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">Study Materials (.DOCX Import & Rich Editor)</h3>
                  <p className="text-xs text-[#8E9BB0]">Upload Word documents or compose UPSC study notes linked to any subject & chapter.</p>
                </div>
                <button
                  onClick={() => setEditingMaterial({})}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#3294FF] hover:bg-[#1E7CE8] text-white text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  New Study Material
                </button>
              </div>
              {materials.length === 0 ? (
                <div className="text-center py-10 text-xs text-[#8E9BB0] border border-dashed border-[#293A52] rounded-xl">
                  No study materials uploaded yet. Click "New Study Material" to upload a .DOCX or create one.
                </div>
              ) : (
                <div className="grid gap-2.5">
                  {materials.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between p-3.5 rounded-xl bg-[#172235] border border-[#293A52]"
                    >
                      <div>
                        <div className="text-sm font-bold text-white">{m.title}</div>
                        <div className="text-[11px] text-[#8E9BB0]">
                          Status: <span className="text-emerald-400 font-semibold">{m.status}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => setEditingMaterial(m)}
                        className="px-3 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-xs font-bold text-[#3294FF] hover:border-[#3294FF] cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === 'videos' && (
        <div className="bg-[#101622] border border-[#223047] rounded-2xl p-5">
          <VideoManager
            subjects={cmsSubjects}
            modules={hierarchy.modules}
            chapters={hierarchy.chapters}
            onNotify={notify}
          />
        </div>
      )}

      {activeTab === 'revision-notes' && (
        <div className="bg-[#101622] border border-[#223047] rounded-2xl p-5">
          {editingRevisionNote ? (
            <RevisionNotesEditor
              initialNote={editingRevisionNote}
              subjects={cmsSubjects}
              modules={hierarchy.modules}
              chapters={hierarchy.chapters}
              onSaved={() => {
                setEditingRevisionNote(null);
                learningSpaceCmsService.listRevisionNotes().then(setRevisionNotes).catch(() => {});
                if (activeSubject?.id) loadSubjectTree(activeSubject.id);
                broadcastSync();
                notify('Quick Revision Notes saved!');
              }}
              onCancel={() => setEditingRevisionNote(null)}
            />
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white">Quick Revision Notes</h3>
                <button
                  onClick={() => setEditingRevisionNote({})}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#3294FF] hover:bg-[#1E7CE8] text-white text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  New Revision Note
                </button>
              </div>
              {revisionNotes.length === 0 ? (
                <div className="text-center py-10 text-xs text-[#8E9BB0] border border-dashed border-[#293A52] rounded-xl">
                  No revision notes created yet.
                </div>
              ) : (
                <div className="grid gap-2.5">
                  {revisionNotes.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between p-3.5 rounded-xl bg-[#172235] border border-[#293A52]"
                    >
                      <div className="text-sm font-bold text-white">{r.title}</div>
                      <button
                        onClick={() => setEditingRevisionNote(r)}
                        className="px-3 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-xs font-bold text-[#3294FF] cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === 'pyqs' && (
        <div className="bg-[#101622] border border-[#223047] rounded-2xl p-5">
          <PyqMcqManagers
            mode="pyqs"
            subjects={cmsSubjects}
            modules={hierarchy.modules}
            chapters={hierarchy.chapters}
            onNotify={notify}
          />
        </div>
      )}

      {activeTab === 'mcqs' && (
        <div className="bg-[#101622] border border-[#223047] rounded-2xl p-5">
          <PyqMcqManagers
            mode="mcqs"
            subjects={cmsSubjects}
            modules={hierarchy.modules}
            chapters={hierarchy.chapters}
            onNotify={notify}
          />
        </div>
      )}

      {activeTab === 'access-policies' && (
        <div className="bg-[#101622] border border-[#223047] rounded-2xl p-5">
          <AccessPolicyManager chapters={hierarchy.chapters} onNotify={notify} />
        </div>
      )}

      {activeTab === 'preview' && (
        <div className="bg-[#101622] border border-[#223047] rounded-2xl p-5">
          <StudentViewPreview subjects={cmsSubjects} />
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="bg-[#101622] border border-[#223047] rounded-2xl p-5 space-y-4">
          <h3 className="text-base font-bold text-white">Learning Space Analytics</h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="p-4 rounded-xl bg-[#172235] border border-[#293A52]">
              <div className="text-xs text-[#8E9BB0]">Study Material Subjects</div>
              <div className="text-2xl font-black text-white mt-1">{studyMaterialSubjects.length}</div>
            </div>
            <div className="p-4 rounded-xl bg-[#172235] border border-[#293A52]">
              <div className="text-xs text-[#8E9BB0]">NCERT Subjects</div>
              <div className="text-2xl font-black text-emerald-400 mt-1">{ncertSubjects.length}</div>
            </div>
            <div className="p-4 rounded-xl bg-[#172235] border border-[#293A52]">
              <div className="text-xs text-[#8E9BB0]">Total Modules</div>
              <div className="text-2xl font-black text-white mt-1">{hierarchy.modules.length}</div>
            </div>
            <div className="p-4 rounded-xl bg-[#172235] border border-[#293A52]">
              <div className="text-xs text-[#8E9BB0]">Total Chapters</div>
              <div className="text-2xl font-black text-white mt-1">{hierarchy.chapters.length}</div>
            </div>
            <div className="p-4 rounded-xl bg-[#172235] border border-[#293A52]">
              <div className="text-xs text-[#8E9BB0]">Active Learners</div>
              <div className="text-2xl font-black text-white mt-1">{analytics.totalLearners || 0}</div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          ADD / EDIT SUBJECT MODAL
         ===================================================================== */}
      {showSubModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#111927] border border-[#293A52] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#223047]">
              <h3 className="text-sm font-black text-white">
                {subForm.id ? 'Edit Subject' : 'Add New Subject to Learning Space'}
              </h3>
              <button
                onClick={() => setShowSubModal(false)}
                className="p-1 text-[#8E9BB0] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block text-[#A6B1C2] font-bold mb-1.5">Learning Space Section *</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setSubForm({ ...subForm, track: 'study-material', classRange: '' })}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border font-bold cursor-pointer transition-all ${
                      subForm.track === 'study-material' || !subForm.track
                        ? 'bg-[#1677F8]/20 border-[#3294FF] text-[#60B0FF]'
                        : 'bg-[#0B111C] border-[#293A52] text-[#8E9BB0] hover:text-white'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Study Material
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSubForm({
                        ...subForm,
                        track: 'ncert',
                        classRange: subForm.classRange || 'Class 6–12',
                        paperName: 'NCERT Foundation',
                      })
                    }
                    className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border font-bold cursor-pointer transition-all ${
                      subForm.track === 'ncert'
                        ? 'bg-[#1677F8]/20 border-[#3294FF] text-[#60B0FF]'
                        : 'bg-[#0B111C] border-[#293A52] text-[#8E9BB0] hover:text-white'
                    }`}
                  >
                    <Library className="w-3.5 h-3.5" />
                    NCERT
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSubForm({
                        ...subForm,
                        track: 'optional',
                        paperName: 'Optional Subject',
                        paperNumber: 'Papers 1 & 2',
                        paperCode: 'Optional Papers 1 & 2',
                        prelimsWeightageMarks: '500 Marks (250 + 250)',
                        mainsWeightageMarks: '500 Marks (250 + 250)',
                        estimatedHours: 90,
                        classRange: '',
                      })
                    }
                    className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                      subForm.track === 'optional'
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-[#0B111C] border-[#293A52] text-[#8E9BB0] hover:text-white'
                    }`}
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    Optional
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-[#A6B1C2] font-bold mb-1">Subject Name *</label>
                <input
                  value={subForm.name}
                  onChange={(e) => setSubForm({ ...subForm, name: e.target.value })}
                  placeholder={
                    subForm.track === 'ncert'
                      ? 'e.g. NCERT Indian History, NCERT Physical Geography'
                      : 'e.g. Current Affairs, World History, Geography Optional'
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none focus:border-[#3294FF]"
                />
              </div>
              {subForm.track === 'ncert' && (
                <div>
                  <label className="block text-[#A6B1C2] font-bold mb-1">NCERT Class Range</label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {['Class 6–12', 'Class 6–8', 'Class 9–10', 'Class 6–10', 'Class 9–12', 'Class 11–12', 'Class 12'].map(
                      (preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setSubForm({ ...subForm, classRange: preset })}
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                            subForm.classRange === preset
                              ? 'bg-[#3294FF]/20 border-[#3294FF] text-[#60B0FF]'
                              : 'bg-[#0B111C] border-[#293A52] text-[#8E9BB0]'
                          }`}
                        >
                          {preset}
                        </button>
                      )
                    )}
                  </div>
                  <input
                    value={subForm.classRange || ''}
                    onChange={(e) => setSubForm({ ...subForm, classRange: e.target.value })}
                    placeholder="e.g. Class 6–12"
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none focus:border-[#3294FF]"
                  />
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A6B1C2] font-bold mb-1">Examination Scope *</label>
                  <select
                    value={subForm.track === 'ncert' ? 'SHARED' : (subForm.examScope || 'UPSC_CSE')}
                    onChange={(e) => setSubForm({ ...subForm, examScope: e.target.value as ExamScope })}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none focus:border-[#3294FF]"
                  >
                    <option value="UPSC_CSE">UPSC Civil Services</option>
                    <option value="APPSC_GROUP_1">APPSC Group I</option>
                    <option value="TGPSC_GROUP_1">TGPSC Group I</option>
                    <option value="SHARED">Shared Across All Exams (NCERT / Common GS)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#A6B1C2] font-bold mb-1">Paper Code</label>
                  <select
                    value={subForm.paperCode}
                    onChange={(e) => setSubForm({ ...subForm, paperCode: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none focus:border-[#3294FF]"
                  >
                    <option value="GS Paper 1">GS Paper 1</option>
                    <option value="GS Paper 2">GS Paper 2</option>
                    <option value="GS Paper 3">GS Paper 3</option>
                    <option value="GS Paper 4">GS Paper 4</option>
                    <option value="Essay Paper">Essay Paper</option>
                    <option value="Prelims Paper 2">Prelims Paper 2 (CSAT)</option>
                    <option value="Optional Papers 1 & 2">Optional Papers 1 & 2</option>
                    <option value="Current Affairs">Current Affairs</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#A6B1C2] font-bold mb-1">Estimated Hours</label>
                  <input
                    type="number"
                    value={subForm.estimatedHours}
                    onChange={(e) => setSubForm({ ...subForm, estimatedHours: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none focus:border-[#3294FF]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A6B1C2] font-bold mb-1">Prelims Weightage</label>
                  <input
                    value={subForm.prelimsWeightageMarks}
                    onChange={(e) => setSubForm({ ...subForm, prelimsWeightageMarks: e.target.value })}
                    placeholder="15-20 Marks"
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none focus:border-[#3294FF]"
                  />
                </div>
                <div>
                  <label className="block text-[#A6B1C2] font-bold mb-1">Mains Weightage</label>
                  <input
                    value={subForm.mainsWeightageMarks}
                    onChange={(e) => setSubForm({ ...subForm, mainsWeightageMarks: e.target.value })}
                    placeholder="25-35 Marks"
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none focus:border-[#3294FF]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[#A6B1C2] font-bold mb-1">Description</label>
                <textarea
                  rows={3}
                  value={subForm.description}
                  onChange={(e) => setSubForm({ ...subForm, description: e.target.value })}
                  placeholder="Short syllabus overview shown in Learning Space..."
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none focus:border-[#3294FF]"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-[#223047] bg-[#0D1420]">
              <button
                onClick={() => setShowSubModal(false)}
                className="px-4 py-2 rounded-xl bg-[#172235] text-xs font-bold text-[#A6B1C2] hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveSubject}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3294FF] hover:bg-[#1E7CE8] text-xs font-bold text-white cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Save & Sync to Learning Space
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          ADD / EDIT MODULE MODAL
         ===================================================================== */}
      {showModModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#111927] border border-[#293A52] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#223047]">
              <h3 className="text-sm font-black text-white">
                {modForm.id ? 'Edit Module' : `Add Module to ${activeSubject?.name}`}
              </h3>
              <button onClick={() => setShowModModal(false)} className="p-1 text-[#8E9BB0] hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[#A6B1C2] font-bold mb-1">Module No.</label>
                  <input
                    value={modForm.moduleNumber}
                    onChange={(e) => setModForm({ ...modForm, moduleNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none focus:border-[#3294FF]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[#A6B1C2] font-bold mb-1">Estimated Hours</label>
                  <input
                    type="number"
                    value={modForm.estimatedHours}
                    onChange={(e) => setModForm({ ...modForm, estimatedHours: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none focus:border-[#3294FF]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[#A6B1C2] font-bold mb-1">Module Title *</label>
                <input
                  value={modForm.title}
                  onChange={(e) => setModForm({ ...modForm, title: e.target.value })}
                  placeholder="e.g. Constitutional Framework & Preamble"
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none focus:border-[#3294FF]"
                />
              </div>
              <div>
                <label className="block text-[#A6B1C2] font-bold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={modForm.description}
                  onChange={(e) => setModForm({ ...modForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none focus:border-[#3294FF]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 px-5 py-3.5 border-t border-[#223047] bg-[#0D1420]">
              <button
                onClick={() => setShowModModal(false)}
                className="px-4 py-2 rounded-xl bg-[#172235] text-xs font-bold text-[#A6B1C2] cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveModule}
                className="px-4 py-2 rounded-xl bg-[#3294FF] hover:bg-[#1E7CE8] text-xs font-bold text-white cursor-pointer"
              >
                Save Module
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          ADD / EDIT CHAPTER MODAL
         ===================================================================== */}
      {showChapModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#111927] border border-[#293A52] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#223047]">
              <h3 className="text-sm font-black text-white">
                {chapForm.id ? 'Edit Chapter' : 'Add Chapter'}
              </h3>
              <button onClick={() => setShowChapModal(false)} className="p-1 text-[#8E9BB0] hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[#A6B1C2] font-bold mb-1">Chapter No.</label>
                  <input
                    type="number"
                    value={chapForm.chapterNumber}
                    onChange={(e) => setChapForm({ ...chapForm, chapterNumber: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none focus:border-[#3294FF]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[#A6B1C2] font-bold mb-1">Est. Minutes</label>
                  <input
                    type="number"
                    value={chapForm.estimatedMinutes}
                    onChange={(e) => setChapForm({ ...chapForm, estimatedMinutes: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none focus:border-[#3294FF]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[#A6B1C2] font-bold mb-1">Chapter Title *</label>
                <input
                  value={chapForm.title}
                  onChange={(e) => setChapForm({ ...chapForm, title: e.target.value })}
                  placeholder="e.g. Fundamental Rights (Articles 12-35)"
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none focus:border-[#3294FF]"
                />
              </div>
              <div>
                <label className="block text-[#A6B1C2] font-bold mb-1">Subheading / Focus</label>
                <input
                  value={chapForm.subheading}
                  onChange={(e) => setChapForm({ ...chapForm, subheading: e.target.value })}
                  placeholder="Key topics covered in this chapter"
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none focus:border-[#3294FF]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 px-5 py-3.5 border-t border-[#223047] bg-[#0D1420]">
              <button
                onClick={() => setShowChapModal(false)}
                className="px-4 py-2 rounded-xl bg-[#172235] text-xs font-bold text-[#A6B1C2] cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveChapter}
                className="px-4 py-2 rounded-xl bg-[#3294FF] hover:bg-[#1E7CE8] text-xs font-bold text-white cursor-pointer"
              >
                Save Chapter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
