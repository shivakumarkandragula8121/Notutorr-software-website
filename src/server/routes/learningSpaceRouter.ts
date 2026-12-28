import { Router, Request, Response } from 'express';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { learningSpaceLocalStore } from '../services/learningSpaceLocalStore';
import {
  checkCumulativeAccess,
  evaluatePlanAccess,
  getDefaultRequiredPlanForResource,
  getDynamicPolicyMap,
  resolveAllowedPlansForResource,
  resolveStudentEntitlement,
  ServerResourceType,
} from '../utils/entitlements';

export const learningSpaceRouter = Router();

const VALID_RESOURCE_TYPES: ServerResourceType[] = [
  'video',
  'notes',
  'revision-notes',
  'pyqs',
  'mcqs',
];

function resolveSubjectTrack(track?: any, id?: any): 'study-material' | 'ncert' | 'optional' {
  const t = String(track || '');
  const sid = String(id || '');
  if (t === 'optional' || sid.startsWith('opt-')) return 'optional';
  if (t === 'ncert' || sid.startsWith('ncert-')) return 'ncert';
  return 'study-material';
}

function computeChapterCompletion(
  progressRow: any,
  availableTypes: ServerResourceType[]
): { completionPct: number; isCompleted: boolean } {
  const types = availableTypes.length > 0 ? availableTypes : VALID_RESOURCE_TYPES;
  if (!progressRow) return { completionPct: 0, isCompleted: false };

  let done = 0;
  for (const t of types) {
    if (t === 'video' && progressRow.video_watched) done += 1;
    else if (t === 'notes' && progressRow.material_completed) done += 1;
    else if (t === 'revision-notes' && progressRow.revision_completed) done += 1;
    else if (t === 'pyqs' && progressRow.pyq_practiced) done += 1;
    else if (t === 'mcqs' && progressRow.mcq_practiced) done += 1;
  }

  const completionPct = Math.round((done / types.length) * 100);
  return {
    completionPct,
    isCompleted: completionPct >= 100,
  };
}

function getModuleStatus(completionPct: number): 'Not Started' | 'In Progress' | 'Completed' {
  if (completionPct <= 0) return 'Not Started';
  if (completionPct >= 100) return 'Completed';
  return 'In Progress';
}

// ============================================================================
// STUDENT-FACING ENDPOINTS
// ============================================================================

// GET /api/learning-space/files/:fileName — Stream uploaded DOCX/PDF as-is
learningSpaceRouter.get('/files/:fileName', async (req: Request, res: Response) => {
  try {
    const fileName = String(req.params.fileName || '');
    const filePath = learningSpaceLocalStore.resolveUploadedDocumentPath(fileName);
    if (!filePath) {
      return res.status(404).json({ success: false, message: 'Document file not found.' });
    }
    const isPdf = fileName.toLowerCase().endsWith('.pdf');
    res.setHeader(
      'Content-Type',
      isPdf
        ? 'application/pdf'
        : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    );
    res.setHeader('Content-Disposition', `inline; filename="${fileName}"`);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.sendFile(filePath);
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to serve file.' });
  }
});

// GET /api/learning-space/subjects — List all published subjects with progress (optional ?track=study-material|ncert)
learningSpaceRouter.get('/subjects', async (req: Request, res: Response) => {
  try {
    const trackFilter = req.query.track ? String(req.query.track) : '';
    if (!isPostgresEnabled()) {
      const store = learningSpaceLocalStore.getAll();
      const deletedIds = store.subjects.filter((s) => s.isDeleted).map((s) => s.id);
      const activeSubjects = store.subjects
        .filter((s) => !s.isDeleted && s.isPublished !== false)
        .filter((s) => {
          const t = resolveSubjectTrack(s.track, s.id);
          return !trackFilter || t === trackFilter;
        })
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((s) => ({
          id: s.id,
          name: s.name,
          paperName: s.paperName,
          paperNumber: s.paperNumber,
          paperCode: s.paperCode,
          track: resolveSubjectTrack(s.track, s.id),
          examScope:
            (s as any).examScope ||
            s.metadata?.examScope ||
            (s.track === 'ncert' || s.id.startsWith('ncert-') ? 'SHARED' : 'UPSC_CSE'),
          classRange: s.classRange || '',
          prelimsWeightageMarks: s.prelimsWeightageMarks,
          mainsWeightageMarks: s.mainsWeightageMarks,
          estimatedHours: Number(s.estimatedHours || 0),
          description: s.description || '',
          modulesCount: store.modules.filter((m) => m.subjectId === s.id).length,
          chaptersCount: store.chapters.filter((c) => c.subjectId === s.id).length,
          overallCompletionPct: 0,
          metadata: s.metadata || {},
        }));
      return res.json({ success: true, source: 'local-store', data: activeSubjects, deletedIds });
    }

    const { studentId } = await resolveStudentEntitlement(req);
    const p = getPool();

    const [subjectsRes, modulesRes, chaptersRes, progressRes] = await Promise.all([
      p.query('SELECT * FROM ls_subjects ORDER BY sort_order ASC, name ASC'),
      p.query('SELECT id, subject_id, estimated_hours FROM ls_modules'),
      p.query('SELECT id, subject_id, module_id FROM ls_chapters'),
      p.query('SELECT * FROM ls_student_progress WHERE student_id = $1', [studentId]),
    ]);

    const progressByChapter = new Map<string, any>();
    for (const pr of progressRes.rows) {
      progressByChapter.set(pr.chapter_id, pr);
    }

    const deletedIds: string[] = [];
    const visibleSubjects = subjectsRes.rows.filter((s) => {
      if (s.metadata?.isDeleted === true) {
        deletedIds.push(s.id);
        return false;
      }
      if (!s.is_published) return false;
      const t = resolveSubjectTrack(s.track || s.metadata?.track, s.id);
      return !trackFilter || t === trackFilter;
    });

    const data = visibleSubjects.map((s) => {
      const mods = modulesRes.rows.filter((m) => m.subject_id === s.id);
      const chaps = chaptersRes.rows.filter((c) => c.subject_id === s.id);
      const totalPct = chaps.reduce((acc, c) => {
        const pr = progressByChapter.get(c.id);
        return acc + (pr ? Number(pr.completion_pct || 0) : 0);
      }, 0);
      const overallCompletionPct = chaps.length > 0 ? Math.round(totalPct / chaps.length) : 0;
      const trackVal = resolveSubjectTrack(s.track || s.metadata?.track, s.id);

      return {
        id: s.id,
        name: s.name,
        paperName: s.paper_name,
        paperNumber: s.paper_number,
        paperCode: s.paper_code,
        track: trackVal,
        examScope:
          s.metadata?.examScope ||
          (trackVal === 'ncert' || String(s.id).startsWith('ncert-') ? 'SHARED' : 'UPSC_CSE'),
        classRange: s.class_range || s.metadata?.classRange || '',
        prelimsWeightageMarks: s.prelims_weightage_marks,
        mainsWeightageMarks: s.mains_weightage_marks,
        estimatedHours: Number(s.estimated_hours || 0),
        description: s.description || '',
        modulesCount: mods.length,
        chaptersCount: chaps.length,
        overallCompletionPct,
        metadata: s.metadata || {},
      };
    });

    return res.json({ success: true, source: 'supabase-postgres', data, deletedIds });
  } catch (err: any) {
    console.error('GET /api/learning-space/subjects error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load subjects.' });
  }
});

// GET /api/learning-space/subjects/:subjectId — Subject detail + modules + chapters (NO protected payloads)
learningSpaceRouter.get('/subjects/:subjectId', async (req: Request, res: Response) => {
  try {
    const subjectId = String(req.params.subjectId || '');
    if (!isPostgresEnabled()) {
      const detail = learningSpaceLocalStore.getSubjectDetail(subjectId);
      return res.json({ success: true, source: 'local-store', data: detail });
    }

    const { studentId, currentPlan, currentPlanDisplay } = await resolveStudentEntitlement(req);
    const p = getPool();

    const subRes = await p.query('SELECT * FROM ls_subjects WHERE id = $1 LIMIT 1', [subjectId]);
    if (subRes.rows.length === 0) {
      return res.json({ success: true, source: 'supabase-postgres', data: null });
    }
    const sub = subRes.rows[0];
    const subTogglesRaw = sub.metadata?.resourceToggles || {};
    const subjectToggles: Record<string, boolean> = {
      video: subTogglesRaw.video !== false,
      notes: subTogglesRaw.notes !== false,
      'revision-notes': subTogglesRaw['revision-notes'] !== false,
      pyqs: subTogglesRaw.pyqs !== false,
      mcqs: subTogglesRaw.mcqs !== false,
    };

    const [modsRes, chapsRes, resMetaRes, progressRes, policyMap, overridesRes] = await Promise.all([
      p.query('SELECT * FROM ls_modules WHERE subject_id = $1 ORDER BY sort_order ASC, module_number ASC', [subjectId]),
      p.query('SELECT * FROM ls_chapters WHERE subject_id = $1 ORDER BY sort_order ASC, chapter_number ASC', [subjectId]),
      p.query(
        `SELECT r.chapter_id, r.resource_type, r.required_plan, r.is_available
         FROM ls_chapter_resources r
         INNER JOIN ls_chapters c ON c.id = r.chapter_id
         WHERE c.subject_id = $1`,
        [subjectId]
      ),
      p.query('SELECT * FROM ls_student_progress WHERE student_id = $1 AND subject_id = $2', [studentId, subjectId]),
      getDynamicPolicyMap(),
      p.query('SELECT resource_type, resource_id, allowed_plans FROM ls_resource_access_overrides'),
    ]);

    const overrideMap = new Map<string, any[]>();
    for (const ov of overridesRes.rows) {
      if (Array.isArray(ov.allowed_plans) && ov.allowed_plans.length > 0) {
        overrideMap.set(`${ov.resource_type}::${ov.resource_id}`, ov.allowed_plans);
      }
    }

    const progressMap = new Map<string, any>();
    for (const pr of progressRes.rows) {
      progressMap.set(pr.chapter_id, pr);
    }

    const resMetaByChapter = new Map<string, Record<string, any>>();
    for (const rm of resMetaRes.rows) {
      if (!resMetaByChapter.has(rm.chapter_id)) {
        resMetaByChapter.set(rm.chapter_id, {});
      }
      const rType = rm.resource_type as ServerResourceType;
      const allowed = overrideMap.get(`${rType}::${rm.chapter_id}`) || policyMap[rType];
      const access = evaluatePlanAccess(currentPlan, allowed, rType);
      resMetaByChapter.get(rm.chapter_id)![rType] = {
        resourceType: rType,
        isAvailable: rm.is_available !== false,
        requiredPlan: access.requiredPlan,
        hasAccess: access.hasAccess,
      };
    }

    const modules = modsRes.rows.map((m) => {
      const modChapters = chapsRes.rows
        .filter((c) => c.module_id === m.id)
        .map((c) => {
          const meta = resMetaByChapter.get(c.id) || {};
          const chTogglesRaw = c.entitlement_overrides?.resourceToggles || {};
          // Ensure all 5 resource types have metadata
          const fullMeta: Record<string, any> = {};
          for (const rt of VALID_RESOURCE_TYPES) {
            const masterOn = subjectToggles[rt] !== false;
            const chapOn = chTogglesRaw[rt] !== false && (meta[rt] ? meta[rt].isAvailable !== false : true);
            const effectiveAvailable = masterOn && chapOn;
            if (meta[rt]) {
              fullMeta[rt] = {
                ...meta[rt],
                isAvailable: effectiveAvailable,
              };
            } else {
              const override = c.entitlement_overrides?.[rt];
              const access = checkCumulativeAccess(currentPlan, rt, override);
              fullMeta[rt] = {
                resourceType: rt,
                isAvailable: effectiveAvailable,
                requiredPlan: access.requiredPlan,
                hasAccess: access.hasAccess,
              };
            }
          }

          const pr = progressMap.get(c.id);
          const completionPct = pr ? Number(pr.completion_pct || 0) : 0;
          const isCompleted = pr ? Boolean(pr.is_completed) : false;

          return {
            id: c.id,
            serialNumber: Number(c.chapter_number || 1),
            title: c.title,
            subheading: c.subheading || '',
            estimatedMinutes: Number(c.estimated_minutes || 45),
            isCompleted,
            completionPct,
            resourceMeta: fullMeta,
            progress: pr
              ? {
                  chapterId: c.id,
                  videoWatched: Boolean(pr.video_watched),
                  videoProgressPct: Number(pr.video_progress_pct || 0),
                  materialCompleted: Boolean(pr.material_completed),
                  revisionCompleted: Boolean(pr.revision_completed),
                  pyqPracticed: Boolean(pr.pyq_practiced),
                  mcqPracticed: Boolean(pr.mcq_practiced),
                  mcqBestScore: pr.mcq_best_score !== null ? Number(pr.mcq_best_score) : null,
                  mcqTotalMarks: pr.mcq_total_marks !== null ? Number(pr.mcq_total_marks) : null,
                  completionPct,
                  isCompleted,
                  updatedAt: pr.updated_at,
                }
              : {
                  chapterId: c.id,
                  videoWatched: false,
                  videoProgressPct: 0,
                  materialCompleted: false,
                  revisionCompleted: false,
                  pyqPracticed: false,
                  mcqPracticed: false,
                  mcqBestScore: null,
                  mcqTotalMarks: null,
                  completionPct: 0,
                  isCompleted: false,
                },
          };
        });

      const modPct =
        modChapters.length > 0
          ? Math.round(modChapters.reduce((acc, ch) => acc + ch.completionPct, 0) / modChapters.length)
          : 0;
      const completedCount = modChapters.filter((ch) => ch.isCompleted).length;

      return {
        id: m.id,
        moduleNumber: m.module_number || '01',
        title: m.title,
        description: m.description || '',
        topicsCount: modChapters.length,
        estimatedHours: Number(m.estimated_hours || 0),
        completedTopicsCount: completedCount,
        completionPct: modPct,
        status: getModuleStatus(modPct),
        topics: modChapters,
      };
    });

    const allChapters = modules.flatMap((m) => m.topics);
    const overallCompletionPct =
      allChapters.length > 0
        ? Math.round(allChapters.reduce((acc, ch) => acc + ch.completionPct, 0) / allChapters.length)
        : 0;

    return res.json({
      success: true,
      source: 'supabase-postgres',
      entitlement: {
        currentPlan,
        currentPlanDisplay,
      },
      data: {
        subjectId: sub.id,
        subjectName: sub.name,
        paperName: sub.paper_name,
        paperNumber: sub.paper_number,
        paperCode: sub.paper_code,
        track: sub.track || sub.metadata?.track || (String(sub.id).startsWith('ncert-') ? 'ncert' : 'study-material'),
        classRange: sub.class_range || sub.metadata?.classRange || '',
        prelimsWeightageMarks: sub.prelims_weightage_marks,
        mainsWeightageMarks: sub.mains_weightage_marks,
        weightage: `${sub.prelims_weightage_marks} (Prelims) · ${sub.mains_weightage_marks} (Mains)`,
        estimatedHours: Number(sub.estimated_hours || 0),
        modulesCount: modules.length,
        userProgressPercent: overallCompletionPct,
        description: sub.description || '',
        resourceToggles: subjectToggles,
        modules,
      },
    });
  } catch (err: any) {
    console.error('GET /api/learning-space/subjects/:subjectId error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load subject.' });
  }
});

// GET /api/learning-space/chapters/:chapterId/resources/:resourceType
// Enforces cumulative subscription access control on the backend!
learningSpaceRouter.get('/chapters/:chapterId/resources/:resourceType', async (req: Request, res: Response) => {
  try {
    const chapterId = String(req.params.chapterId || '');
    const resourceType = String(req.params.resourceType || '') as ServerResourceType;

    if (!VALID_RESOURCE_TYPES.includes(resourceType)) {
      return res.status(400).json({ success: false, message: 'Invalid resource type.' });
    }

    const { currentPlan, currentPlanDisplay } = await resolveStudentEntitlement(req);

    if (!isPostgresEnabled()) {
      const access = checkCumulativeAccess(currentPlan, resourceType);
      if (!access.hasAccess) {
        return res.status(403).json({
          success: false,
          locked: true,
          requiredPlan: access.requiredPlan,
          requiredPlanDisplay: access.requiredPlanDisplay,
          currentPlan,
          currentPlanDisplay,
          benefits: access.benefits,
          message: `Upgrade to ${access.requiredPlanDisplay} to unlock this resource.`,
        });
      }
      if (!learningSpaceLocalStore.isResourceEnabled(chapterId, resourceType)) {
        return res.json({ success: true, source: 'local-store', isAvailable: false, disabledByAdmin: true, data: null });
      }
      const matches = learningSpaceLocalStore.getResources({ chapterId, resourceType, status: 'published' });
      if (matches.length === 0) {
        return res.json({ success: true, source: 'local-store', data: null });
      }
      const primary = matches[0];
      const payload = primary.payload || { title: primary.title };
      if (resourceType === 'notes') {
        const docUrl = payload.fileUrl || payload.pdfUrl || payload.pdfDataUrl || undefined;
        const inferredType =
          payload.fileType ||
          (docUrl && String(docUrl).toLowerCase().endsWith('.pdf')
            ? 'pdf'
            : docUrl && String(docUrl).toLowerCase().endsWith('.docx')
            ? 'docx'
            : undefined);
        return res.json({
          success: true,
          source: 'local-store',
          data: {
            title: payload.title || primary.title,
            subtitle: payload.description || '',
            readTime: '12 min read',
            lastUpdated: new Date(primary.updatedAt).toLocaleDateString(),
            pdfFileName: payload.sourceDocxName || `${primary.title.replace(/\s+/g, '_')}.${inferredType || 'docx'}`,
            pdfDataUrl: docUrl,
            fileUrl: docUrl,
            fileType: inferredType,
            sourceDocxName: payload.sourceDocxName || '',
            htmlContent: payload.htmlContent || '',
            headerText: payload.headerText,
            footerText: payload.footerText,
            sections: payload.sections || [],
          },
        });
      }
      return res.json({
        success: true,
        source: 'local-store',
        data: payload,
      });
    }

    const p = getPool();
    const rowRes = await p.query(
      'SELECT required_plan, is_available, payload FROM ls_chapter_resources WHERE chapter_id = $1 AND resource_type = $2 LIMIT 1',
      [chapterId, resourceType]
    );

    const row = rowRes.rows[0];
    const allowedPlans = await resolveAllowedPlansForResource(resourceType, chapterId);
    const access = evaluatePlanAccess(currentPlan, allowedPlans, resourceType);

    if (!access.hasAccess) {
      // NEVER expose protected content on 403
      return res.status(403).json({
        success: false,
        locked: true,
        requiredPlan: access.requiredPlan,
        requiredPlanDisplay: access.requiredPlanDisplay,
        currentPlan,
        currentPlanDisplay,
        benefits: access.benefits,
        message: `Your current plan (${currentPlanDisplay}) does not include access to this resource. Upgrade to ${access.requiredPlanDisplay} to unlock it.`,
      });
    }

    // Check normalized CMS tables for published items first, then merge/fallback to ls_chapter_resources
    let cmsPayload: any = null;
    if (resourceType === 'video') {
      const vRes = await p.query(
        `SELECT id, title, description, faculty, duration, thumbnail_url, video_source, chapters_json
         FROM ls_learning_videos WHERE chapter_id = $1 AND status = 'published' ORDER BY sort_order ASC`,
        [chapterId]
      );
      if (vRes.rows.length > 0) {
        const primary = vRes.rows[0];
        cmsPayload = {
          title: primary.title,
          faculty: primary.faculty,
          facultyDesignation: 'Notutorr IAS Faculty',
          duration: primary.duration,
          hasAccess: true,
          videoUrl: primary.video_source,
          thumbnailUrl: primary.thumbnail_url,
          chapters: primary.chapters_json || [],
          lessons: vRes.rows.map((v) => ({
            id: v.id,
            title: v.title,
            description: v.description,
            faculty: v.faculty,
            duration: v.duration,
            videoUrl: v.video_source,
            thumbnailUrl: v.thumbnail_url,
          })),
        };
      }
    } else if (resourceType === 'notes') {
      const mRes = await p.query(
        `SELECT id, title, description, html_content, header_text, footer_text, pdf_url, source_docx_name, updated_at
         FROM ls_study_materials WHERE chapter_id = $1 AND status = 'published' ORDER BY sort_order ASC LIMIT 1`,
        [chapterId]
      );
      if (mRes.rows[0]) {
        const m = mRes.rows[0];
        const docUrl = m.pdf_url || undefined;
        const inferredType =
          docUrl && String(docUrl).toLowerCase().endsWith('.pdf')
            ? 'pdf'
            : docUrl && String(docUrl).toLowerCase().endsWith('.docx')
            ? 'docx'
            : undefined;
        cmsPayload = {
          title: m.title,
          subtitle: m.description,
          readTime: '12 min read',
          lastUpdated: new Date(m.updated_at).toLocaleDateString(),
          pdfFileName: m.source_docx_name || `${m.title.replace(/\s+/g, '_')}.${inferredType || 'pdf'}`,
          pdfDataUrl: docUrl,
          fileUrl: docUrl,
          fileType: inferredType,
          sourceDocxName: m.source_docx_name || '',
          htmlContent: m.html_content,
          headerText: m.header_text,
          footerText: m.footer_text,
          sections: row?.payload?.sections || [],
        };
      }
    } else if (resourceType === 'revision-notes') {
      const rRes = await p.query(
        `SELECT id, title, summary, sections_json, html_content, updated_at
         FROM ls_revision_notes WHERE chapter_id = $1 AND status = 'published' ORDER BY sort_order ASC LIMIT 1`,
        [chapterId]
      );
      if (rRes.rows[0]) {
        const rn = rRes.rows[0];
        const revDocUrl = row?.payload?.pdfDataUrl || row?.payload?.fileUrl || undefined;
        cmsPayload = {
          title: rn.title,
          subtitle: rn.summary,
          readTime: '5 min quick glance',
          lastUpdated: new Date(rn.updated_at).toLocaleDateString(),
          pdfFileName: row?.payload?.pdfFileName || `${rn.title.replace(/\s+/g, '_')}_Revision.pdf`,
          pdfDataUrl: revDocUrl,
          fileUrl: revDocUrl,
          fileType: revDocUrl && String(revDocUrl).toLowerCase().endsWith('.pdf') ? 'pdf' : undefined,
          htmlContent: rn.html_content,
          sections: Array.isArray(rn.sections_json) && rn.sections_json.length > 0 ? rn.sections_json : row?.payload?.sections || [],
        };
      }
    } else if (resourceType === 'pyqs') {
      const qRes = await p.query(
        `SELECT * FROM ls_pyq_questions WHERE chapter_id = $1 AND status = 'published' ORDER BY exam_year DESC, sort_order ASC`,
        [chapterId]
      );
      if (qRes.rows.length > 0) {
        const prelims = qRes.rows
          .filter((q) => q.exam_stage === 'prelims')
          .map((q, idx) => ({
            id: q.id,
            questionNumber: idx + 1,
            year: `UPSC CSE Prelims ${q.exam_year}`,
            difficulty: q.difficulty,
            question: q.statement,
            options: q.options_json || [],
            correctOption: Number(q.correct_option || 0),
            explanation: q.explanation,
          }));
        const mains = qRes.rows
          .filter((q) => q.exam_stage === 'mains')
          .map((q) => ({
            id: q.id,
            year: `UPSC CSE Mains ${q.exam_year} · ${q.paper}`,
            marks: `${q.marks} Marks`,
            wordLimit: `${q.word_limit} Words`,
            question: q.statement,
            demandOfQuestion: q.explanation,
            modelAnswerFramework: q.model_answer
              ? { introduction: q.model_answer, dimensions: [], conclusion: '' }
              : undefined,
          }));
        cmsPayload = { hasPYQs: true, prelims, mains };
      }
    } else if (resourceType === 'mcqs') {
      const mRes = await p.query(
        `SELECT * FROM ls_mcq_questions WHERE chapter_id = $1 AND status = 'published' ORDER BY sort_order ASC`,
        [chapterId]
      );
      if (mRes.rows.length > 0) {
        const prelimsQuestions = mRes.rows
          .filter((q) => q.exam_stage === 'prelims')
          .map((q, idx) => ({
            id: q.id,
            questionNumber: idx + 1,
            difficulty: q.difficulty,
            question: q.statement,
            options: q.options_json || [],
            correctOption: Number(q.correct_option || 0),
            explanation: q.explanation,
          }));
        const mainsRows = mRes.rows.filter((q) => q.exam_stage === 'mains');
        const mainsQuestions = mainsRows.map((q) => {
          const meta = (q.option_explanations_json && typeof q.option_explanations_json === 'object' && !Array.isArray(q.option_explanations_json))
            ? q.option_explanations_json
            : {};
          return {
            id: q.id,
            marks: meta.marks || '15 Marks',
            wordLimit: meta.wordLimit || '250 Words',
            question: q.statement,
            directive: meta.directive,
            demandOfQuestion: q.explanation,
            evaluationCriteria: Array.isArray(meta.evaluationCriteria) ? meta.evaluationCriteria : undefined,
            modelFramework: meta.modelFramework || undefined,
          };
        });
        cmsPayload = {
          prelimsQuestions,
          mainsPractice: mainsQuestions[0] || row?.payload?.mainsPractice || null,
          mainsQuestions: mainsQuestions.length > 0 ? mainsQuestions : (row?.payload?.mainsQuestions || (row?.payload?.mainsPractice ? [row.payload.mainsPractice] : [])),
        };
      }
    }

    const finalPayload = cmsPayload || row?.payload || null;
    if (!finalPayload && (!row || row.is_available === false)) {
      return res.json({
        success: true,
        source: 'supabase-postgres',
        isAvailable: false,
        data: null,
      });
    }

    return res.json({
      success: true,
      source: 'supabase-postgres',
      isAvailable: true,
      requiredPlan: access.requiredPlan,
      currentPlan,
      data: finalPayload,
    });
  } catch (err: any) {
    console.error('GET /api/learning-space/chapters/:chapterId/resources/:resourceType error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load resource.' });
  }
});

// PUT /api/learning-space/progress — Save real learning activity progress (3-level tracking)
learningSpaceRouter.put('/progress', async (req: Request, res: Response) => {
  try {
    const { studentId } = await resolveStudentEntitlement(req);
    const {
      subjectId,
      moduleId,
      chapterId,
      videoWatched,
      videoProgressPct,
      materialCompleted,
      revisionCompleted,
      pyqPracticed,
      mcqPracticed,
      mcqBestScore,
      mcqTotalMarks,
    } = req.body || {};

    if (!subjectId || !moduleId || !chapterId) {
      return res.status(400).json({ success: false, message: 'subjectId, moduleId, and chapterId are required.' });
    }

    if (!isPostgresEnabled()) {
      return res.json({ success: true, source: 'local-fallback' });
    }

    const p = getPool();
    const existingRes = await p.query(
      'SELECT * FROM ls_student_progress WHERE student_id = $1 AND chapter_id = $2 LIMIT 1',
      [studentId, chapterId]
    );
    const existing = existingRes.rows[0] || {};

    const nextVideoPct =
      videoProgressPct !== undefined ? Math.max(Number(existing.video_progress_pct || 0), Number(videoProgressPct)) : Number(existing.video_progress_pct || 0);
    const nextVideoWatched =
      videoWatched !== undefined ? Boolean(videoWatched) || Boolean(existing.video_watched) : Boolean(existing.video_watched) || nextVideoPct >= 80;
    const nextMaterial =
      materialCompleted !== undefined ? Boolean(materialCompleted) || Boolean(existing.material_completed) : Boolean(existing.material_completed);
    const nextRevision =
      revisionCompleted !== undefined ? Boolean(revisionCompleted) || Boolean(existing.revision_completed) : Boolean(existing.revision_completed);
    const nextPyq =
      pyqPracticed !== undefined ? Boolean(pyqPracticed) || Boolean(existing.pyq_practiced) : Boolean(existing.pyq_practiced);
    const nextMcq =
      mcqPracticed !== undefined ? Boolean(mcqPracticed) || Boolean(existing.mcq_practiced) : Boolean(existing.mcq_practiced);

    const nextBestScore =
      mcqBestScore !== undefined
        ? Math.max(Number(existing.mcq_best_score ?? -1), Number(mcqBestScore))
        : existing.mcq_best_score ?? null;
    const nextTotalMarks = mcqTotalMarks !== undefined ? Number(mcqTotalMarks) : existing.mcq_total_marks ?? null;

    // Determine available resource types for this chapter
    const availRes = await p.query(
      'SELECT resource_type FROM ls_chapter_resources WHERE chapter_id = $1 AND is_available = TRUE',
      [chapterId]
    );
    const availableTypes = availRes.rows.map((r) => r.resource_type as ServerResourceType);

    const computed = computeChapterCompletion(
      {
        video_watched: nextVideoWatched,
        material_completed: nextMaterial,
        revision_completed: nextRevision,
        pyq_practiced: nextPyq,
        mcq_practiced: nextMcq,
      },
      availableTypes
    );

    const id = existing.id || `lsp-${studentId}-${chapterId}`;
    await p.query(
      `INSERT INTO ls_student_progress (
         id, student_id, subject_id, module_id, chapter_id,
         video_watched, video_progress_pct, material_completed, revision_completed,
         pyq_practiced, mcq_practiced, mcq_best_score, mcq_total_marks,
         completion_pct, is_completed, updated_at
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,NOW())
       ON CONFLICT (student_id, chapter_id) DO UPDATE SET
         video_watched = EXCLUDED.video_watched,
         video_progress_pct = EXCLUDED.video_progress_pct,
         material_completed = EXCLUDED.material_completed,
         revision_completed = EXCLUDED.revision_completed,
         pyq_practiced = EXCLUDED.pyq_practiced,
         mcq_practiced = EXCLUDED.mcq_practiced,
         mcq_best_score = EXCLUDED.mcq_best_score,
         mcq_total_marks = EXCLUDED.mcq_total_marks,
         completion_pct = EXCLUDED.completion_pct,
         is_completed = EXCLUDED.is_completed,
         updated_at = NOW()`,
      [
        id,
        studentId,
        subjectId,
        moduleId,
        chapterId,
        nextVideoWatched,
        nextVideoPct,
        nextMaterial,
        nextRevision,
        nextPyq,
        nextMcq,
        nextBestScore,
        nextTotalMarks,
        computed.completionPct,
        computed.isCompleted,
      ]
    );

    return res.json({
      success: true,
      data: {
        chapterId,
        videoWatched: nextVideoWatched,
        videoProgressPct: nextVideoPct,
        materialCompleted: nextMaterial,
        revisionCompleted: nextRevision,
        pyqPracticed: nextPyq,
        mcqPracticed: nextMcq,
        mcqBestScore: nextBestScore,
        mcqTotalMarks: nextTotalMarks,
        completionPct: computed.completionPct,
        isCompleted: computed.isCompleted,
      },
    });
  } catch (err: any) {
    console.error('PUT /api/learning-space/progress error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save progress.' });
  }
});

// POST /api/learning-space/seed-if-empty — Idempotent seed of a subject into Postgres or local store
learningSpaceRouter.post('/seed-if-empty', async (req: Request, res: Response) => {
  try {
    const { subject } = req.body || {};
    if (!subject || !subject.subjectId) {
      return res.status(400).json({ success: false, message: 'subject payload required.' });
    }

    if (!isPostgresEnabled()) {
      const result = learningSpaceLocalStore.seedSubjectTree(subject);
      return res.json({ success: true, source: 'local-store', ...result });
    }

    const p = getPool();
    const existing = await p.query('SELECT id FROM ls_subjects WHERE id = $1 LIMIT 1', [subject.subjectId]);
    if (existing.rows.length > 0) {
      return res.json({ success: true, alreadySeeded: true });
    }

    const client = await p.connect();
    try {
      await client.query('BEGIN');
      const trackVal = resolveSubjectTrack(subject.track, subject.subjectId);
      const classRangeVal = String(subject.classRange || '');
      await client.query(
        `INSERT INTO ls_subjects (
           id, name, paper_name, paper_number, paper_code,
           prelims_weightage_marks, mains_weightage_marks, estimated_hours,
           description, sort_order, is_published, track, class_range
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,TRUE,$11,$12)
         ON CONFLICT (id) DO NOTHING`,
        [
          subject.subjectId,
          subject.subjectName || subject.subjectId,
          subject.paperName || 'General Studies',
          subject.paperNumber || 'Paper I',
          subject.paperCode || 'GS Paper 1',
          subject.prelimsWeightageMarks || subject.weightage || '15-20 Marks',
          subject.mainsWeightageMarks || subject.weightage || '20-30 Marks',
          Number(subject.estimatedHours || 30),
          subject.description || '',
          Number(subject.sortOrder || 0),
          trackVal,
          classRangeVal,
        ]
      );

      const modules = Array.isArray(subject.modules) ? subject.modules : [];
      for (let mi = 0; mi < modules.length; mi++) {
        const mod = modules[mi];
        const modId = `${subject.subjectId}__${mod.id}`;
        await client.query(
          `INSERT INTO ls_modules (id, subject_id, module_number, title, description, estimated_hours, sort_order)
           VALUES ($1,$2,$3,$4,$5,$6,$7)
           ON CONFLICT (id) DO NOTHING`,
          [
            modId,
            subject.subjectId,
            mod.moduleNumber || String(mi + 1).padStart(2, '0'),
            mod.title,
            mod.description || '',
            Number(mod.estimatedHours || 8),
            mi,
          ]
        );

        const topics = Array.isArray(mod.topics) ? mod.topics : [];
        for (let ci = 0; ci < topics.length; ci++) {
          const t = topics[ci];
          const chapId = `${subject.subjectId}__${t.id}`;
          await client.query(
            `INSERT INTO ls_chapters (id, module_id, subject_id, chapter_number, title, subheading, estimated_minutes, sort_order)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
             ON CONFLICT (id) DO NOTHING`,
            [
              chapId,
              modId,
              subject.subjectId,
              Number(t.serialNumber || ci + 1),
              t.title,
              t.subheading || '',
              Number(t.estimatedMinutes || 45),
              ci,
            ]
          );

          const resources: { type: ServerResourceType; payload: any; available: boolean }[] = [
            { type: 'video', payload: t.video || {}, available: Boolean(t.video) },
            { type: 'notes', payload: t.notes || {}, available: Boolean(t.notes) },
            { type: 'revision-notes', payload: t.revisionNotes || {}, available: Boolean(t.revisionNotes) },
            {
              type: 'pyqs',
              payload: { hasPYQs: t.hasPYQs !== false, ...(t.pyqs || { prelims: [], mains: [] }) },
              available: true,
            },
            { type: 'mcqs', payload: t.mcqs || { prelimsQuestions: [], mainsPractice: null }, available: true },
          ];

          for (const r of resources) {
            await client.query(
              `INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload)
               VALUES ($1,$2,$3,$4,$5,$6::jsonb)
               ON CONFLICT (chapter_id, resource_type) DO NOTHING`,
              [
                `${chapId}__${r.type}`,
                chapId,
                r.type,
                getDefaultRequiredPlanForResource(r.type),
                r.available,
                JSON.stringify(r.payload),
              ]
            );
          }
        }
      }

      await client.query('COMMIT');
      return res.json({ success: true, seeded: true });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  } catch (err: any) {
    console.error('POST /api/learning-space/seed-if-empty error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to seed subject.' });
  }
});

// ============================================================================
// ADMIN ENDPOINTS (Protected by requireAdminAuth in server.ts)
// ============================================================================

// GET /api/learning-space/admin/subjects — List all subjects for Admin
learningSpaceRouter.get('/admin/subjects', async (req: Request, res: Response) => {
  try {
    const trackFilter = req.query.track ? String(req.query.track) : '';
    if (!isPostgresEnabled()) {
      const store = learningSpaceLocalStore.getAll();
      const deletedIds = store.subjects.filter((s) => s.isDeleted).map((s) => s.id);
      const data = store.subjects
        .filter((s) => !s.isDeleted)
        .filter((s) => {
          const t = resolveSubjectTrack(s.track, s.id);
          return !trackFilter || t === trackFilter;
        })
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((s) => ({
          id: s.id,
          name: s.name,
          paperName: s.paperName,
          paperNumber: s.paperNumber,
          paperCode: s.paperCode,
          track: resolveSubjectTrack(s.track, s.id),
          examScope:
            (s as any).examScope ||
            s.metadata?.examScope ||
            (s.track === 'ncert' || s.id.startsWith('ncert-') ? 'SHARED' : 'UPSC_CSE'),
          classRange: s.classRange || '',
          prelimsWeightageMarks: s.prelimsWeightageMarks,
          mainsWeightageMarks: s.mainsWeightageMarks,
          estimatedHours: Number(s.estimatedHours || 0),
          description: s.description || '',
          sortOrder: s.sortOrder,
          isPublished: s.isPublished !== false,
          modulesCount: store.modules.filter((m) => m.subjectId === s.id).length,
          chaptersCount: store.chapters.filter((c) => c.subjectId === s.id).length,
        }));
      return res.json({ success: true, data, deletedIds });
    }
    const p = getPool();
    const [subs, mods, chaps] = await Promise.all([
      p.query('SELECT * FROM ls_subjects ORDER BY sort_order ASC, name ASC'),
      p.query('SELECT id, subject_id FROM ls_modules'),
      p.query('SELECT id, subject_id FROM ls_chapters'),
    ]);
    const deletedIds: string[] = [];
    const data = subs.rows
      .filter((s) => {
        if (s.metadata?.isDeleted === true) {
          deletedIds.push(s.id);
          return false;
        }
        const t = resolveSubjectTrack(s.track || s.metadata?.track, s.id);
        return !trackFilter || t === trackFilter;
      })
      .map((s) => ({
        id: s.id,
        name: s.name,
        paperName: s.paper_name,
        paperNumber: s.paper_number,
        paperCode: s.paper_code,
        track: resolveSubjectTrack(s.track || s.metadata?.track, s.id),
        metadata: s.metadata || {},
        classRange: s.class_range || s.metadata?.classRange || '',
        prelimsWeightageMarks: s.prelims_weightage_marks,
        mainsWeightageMarks: s.mains_weightage_marks,
        estimatedHours: Number(s.estimated_hours || 0),
        description: s.description || '',
        sortOrder: s.sort_order,
        isPublished: s.is_published,
        modulesCount: mods.rows.filter((m) => m.subject_id === s.id).length,
        chaptersCount: chaps.rows.filter((c) => c.subject_id === s.id).length,
      }));
    return res.json({ success: true, data, deletedIds });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to list admin subjects.' });
  }
});

// GET /api/learning-space/admin/subjects/:subjectId — Full subject tree with resource payloads
learningSpaceRouter.get('/admin/subjects/:subjectId', async (req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) {
      const subjectId = String(req.params.subjectId || '');
      const tree = learningSpaceLocalStore.getAdminSubjectTree(subjectId);
      return res.json({ success: true, data: tree });
    }
    const subjectId = String(req.params.subjectId || '');
    const p = getPool();
    const subRes = await p.query('SELECT * FROM ls_subjects WHERE id = $1 LIMIT 1', [subjectId]);
    if (!subRes.rows[0]) {
      return res.status(404).json({ success: false, message: 'Subject not found.' });
    }
    const s = subRes.rows[0];
    const [modsRes, chapsRes, resRows] = await Promise.all([
      p.query('SELECT * FROM ls_modules WHERE subject_id = $1 ORDER BY sort_order ASC', [subjectId]),
      p.query('SELECT * FROM ls_chapters WHERE subject_id = $1 ORDER BY sort_order ASC', [subjectId]),
      p.query(
        `SELECT r.* FROM ls_chapter_resources r
         INNER JOIN ls_chapters c ON c.id = r.chapter_id
         WHERE c.subject_id = $1`,
        [subjectId]
      ),
    ]);

    const resMap = new Map<string, Record<string, any>>();
    for (const r of resRows.rows) {
      if (!resMap.has(r.chapter_id)) resMap.set(r.chapter_id, {});
      resMap.get(r.chapter_id)![r.resource_type] = {
        requiredPlan: r.required_plan,
        isAvailable: r.is_available,
        payload: r.payload,
      };
    }

    const subTogglesRaw = s.metadata?.resourceToggles || {};
    const subjectToggles: Record<string, boolean> = {
      video: subTogglesRaw.video !== false,
      notes: subTogglesRaw.notes !== false,
      'revision-notes': subTogglesRaw['revision-notes'] !== false,
      pyqs: subTogglesRaw.pyqs !== false,
      mcqs: subTogglesRaw.mcqs !== false,
    };

    const modules = modsRes.rows.map((m) => ({
      id: m.id,
      subjectId: m.subject_id,
      moduleNumber: m.module_number,
      title: m.title,
      description: m.description,
      estimatedHours: Number(m.estimated_hours || 0),
      sortOrder: m.sort_order,
      chapters: chapsRes.rows
        .filter((c) => c.module_id === m.id)
        .map((c) => {
          const chResMap = resMap.get(c.id) || {};
          const chTogglesRaw = c.entitlement_overrides?.resourceToggles || {};
          const chToggles: Record<string, boolean> = {};
          for (const rt of VALID_RESOURCE_TYPES) {
            chToggles[rt] = chTogglesRaw[rt] !== false && (chResMap[rt] ? chResMap[rt].isAvailable !== false : true);
          }
          return {
            id: c.id,
            moduleId: c.module_id,
            subjectId: c.subject_id,
            chapterNumber: c.chapter_number,
            title: c.title,
            subheading: c.subheading,
            estimatedMinutes: c.estimated_minutes,
            sortOrder: c.sort_order,
            resourceToggles: chToggles,
            resources: chResMap,
          };
        }),
    }));

    return res.json({
      success: true,
      data: {
        id: s.id,
        name: s.name,
        paperName: s.paper_name,
        paperNumber: s.paper_number,
        paperCode: s.paper_code,
        track: resolveSubjectTrack(s.track || s.metadata?.track, s.id),
        classRange: s.class_range || s.metadata?.classRange || '',
        prelimsWeightageMarks: s.prelims_weightage_marks,
        mainsWeightageMarks: s.mains_weightage_marks,
        estimatedHours: Number(s.estimated_hours || 0),
        description: s.description || '',
        sortOrder: s.sort_order,
        isPublished: s.is_published,
        resourceToggles: subjectToggles,
        modules,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load subject tree.' });
  }
});

// POST /api/learning-space/admin/subjects — Create or update subject
learningSpaceRouter.post('/admin/subjects', async (req: Request, res: Response) => {
  try {
    const b = req.body || {};
    const id = String(b.id || `subj-${Date.now()}`);
    if (!b.name) return res.status(400).json({ success: false, message: 'Subject name is required.' });
    const trackVal = resolveSubjectTrack(b.track, id);
    const classRangeVal = String(b.classRange || '').trim();
    const examScopeVal = String(
      b.examScope || (trackVal === 'ncert' ? 'SHARED' : 'UPSC_CSE')
    ).trim();
    const mergedMeta = {
      ...(b.metadata && typeof b.metadata === 'object' ? b.metadata : {}),
      track: trackVal,
      classRange: classRangeVal,
      examScope: examScopeVal,
    };

    if (isPostgresEnabled()) {
      await getPool().query(
        `INSERT INTO ls_subjects (
           id, name, paper_name, paper_number, paper_code,
           prelims_weightage_marks, mains_weightage_marks, estimated_hours,
           description, sort_order, is_published, track, class_range, metadata, updated_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb,NOW())
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name,
           paper_name = EXCLUDED.paper_name,
           paper_number = EXCLUDED.paper_number,
           paper_code = EXCLUDED.paper_code,
           prelims_weightage_marks = EXCLUDED.prelims_weightage_marks,
           mains_weightage_marks = EXCLUDED.mains_weightage_marks,
           estimated_hours = EXCLUDED.estimated_hours,
           description = EXCLUDED.description,
           sort_order = EXCLUDED.sort_order,
           is_published = EXCLUDED.is_published,
           track = EXCLUDED.track,
           class_range = EXCLUDED.class_range,
           metadata = (COALESCE(ls_subjects.metadata, '{}'::jsonb) - 'isDeleted') || EXCLUDED.metadata,
           updated_at = NOW()`,
        [
          id,
          String(b.name).trim(),
          String(b.paperName || (trackVal === 'ncert' ? 'NCERT Foundation' : 'General Studies')).trim(),
          String(b.paperNumber || 'Paper I').trim(),
          String(b.paperCode || (trackVal === 'ncert' ? 'NCERT' : 'GS Paper 1')).trim(),
          String(b.prelimsWeightageMarks || '15-20 Marks').trim(),
          String(b.mainsWeightageMarks || '25-35 Marks').trim(),
          Number(b.estimatedHours || 30),
          String(b.description || '').trim(),
          Number(b.sortOrder || 0),
          b.isPublished !== false,
          trackVal,
          classRangeVal,
          JSON.stringify(mergedMeta),
        ]
      );
    } else {
      const saved = learningSpaceLocalStore.upsertSubject({
        id: b.id ? String(b.id) : undefined,
        name: String(b.name).trim(),
        paperName: String(b.paperName || (trackVal === 'ncert' ? 'NCERT Foundation' : trackVal === 'optional' ? 'Optional Subject' : 'General Studies')).trim(),
        paperNumber: String(b.paperNumber || (trackVal === 'optional' ? 'Papers 1 & 2' : 'Paper I')).trim(),
        paperCode: String(b.paperCode || (trackVal === 'ncert' ? 'NCERT' : trackVal === 'optional' ? 'Optional Papers 1 & 2' : 'GS Paper 1')).trim(),
        track: trackVal,
        classRange: classRangeVal,
        prelimsWeightageMarks: String(b.prelimsWeightageMarks || (trackVal === 'optional' ? '500 Marks (250 + 250)' : '15-20 Marks')).trim(),
        mainsWeightageMarks: String(b.mainsWeightageMarks || (trackVal === 'optional' ? '500 Marks (250 + 250)' : '25-35 Marks')).trim(),
        estimatedHours: Number(b.estimatedHours || (trackVal === 'optional' ? 90 : 30)),
        description: String(b.description || '').trim(),
        sortOrder: Number(b.sortOrder || 0),
        isPublished: b.isPublished !== false,
        metadata: mergedMeta,
      } as any);
      return res.json({ success: true, id: saved.id, subject: saved });
    }

    return res.json({ success: true, id });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save subject.' });
  }
});

// DELETE /api/learning-space/admin/subjects/:subjectId
learningSpaceRouter.delete('/admin/subjects/:subjectId', async (req: Request, res: Response) => {
  try {
    const subjectId = String(req.params.subjectId);
    if (isPostgresEnabled()) {
      const p = getPool();
      await p.query('DELETE FROM ls_modules WHERE subject_id = $1', [subjectId]);
      await p.query(
        `INSERT INTO ls_subjects (id, name, is_published, track, metadata, updated_at)
         VALUES ($1, $1, FALSE, $2, '{"isDeleted":true}'::jsonb, NOW())
         ON CONFLICT (id) DO UPDATE SET
           is_published = FALSE,
           metadata = COALESCE(ls_subjects.metadata, '{}'::jsonb) || '{"isDeleted":true}'::jsonb,
           updated_at = NOW()`,
        [subjectId, resolveSubjectTrack(undefined, subjectId)]
      );
    } else {
      learningSpaceLocalStore.deleteSubject(subjectId);
    }
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete subject.' });
  }
});

// POST /api/learning-space/admin/modules — Create or update module
learningSpaceRouter.post('/admin/modules', async (req: Request, res: Response) => {
  try {
    const b = req.body || {};
    const id = String(b.id || `${b.subjectId}__mod-${Date.now()}`);
    if (!b.subjectId || !b.title) {
      return res.status(400).json({ success: false, message: 'subjectId and title are required.' });
    }
    if (isPostgresEnabled()) {
      await getPool().query(
        `INSERT INTO ls_modules (id, subject_id, module_number, title, description, estimated_hours, sort_order, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,NOW())
         ON CONFLICT (id) DO UPDATE SET
           module_number = EXCLUDED.module_number,
           title = EXCLUDED.title,
           description = EXCLUDED.description,
           estimated_hours = EXCLUDED.estimated_hours,
           sort_order = EXCLUDED.sort_order,
           updated_at = NOW()`,
        [
          id,
          String(b.subjectId),
          String(b.moduleNumber || '01'),
          String(b.title).trim(),
          String(b.description || '').trim(),
          Number(b.estimatedHours || 8),
          Number(b.sortOrder || 0),
        ]
      );
    } else {
      const saved = learningSpaceLocalStore.upsertModule({
        id: b.id ? String(b.id) : undefined,
        subjectId: String(b.subjectId),
        moduleNumber: b.moduleNumber ? String(b.moduleNumber) : undefined,
        title: String(b.title).trim(),
        description: String(b.description || '').trim(),
        estimatedHours: Number(b.estimatedHours || 8),
        sortOrder: b.sortOrder !== undefined ? Number(b.sortOrder) : undefined,
      });
      return res.json({ success: true, id: saved.id, module: saved });
    }
    return res.json({ success: true, id });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save module.' });
  }
});

// PUT /api/learning-space/admin/modules/reorder
learningSpaceRouter.put('/admin/modules/reorder', async (req: Request, res: Response) => {
  try {
    const { orderedIds } = req.body || {};
    if (isPostgresEnabled() && Array.isArray(orderedIds)) {
      const p = getPool();
      for (let i = 0; i < orderedIds.length; i++) {
        await p.query('UPDATE ls_modules SET sort_order = $1, module_number = $2, updated_at = NOW() WHERE id = $3', [
          i,
          String(i + 1).padStart(2, '0'),
          String(orderedIds[i]),
        ]);
      }
    }
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to reorder modules.' });
  }
});

// DELETE /api/learning-space/admin/modules/:moduleId
learningSpaceRouter.delete('/admin/modules/:moduleId', async (req: Request, res: Response) => {
  try {
    if (isPostgresEnabled()) {
      await getPool().query('DELETE FROM ls_modules WHERE id = $1', [String(req.params.moduleId)]);
    } else {
      learningSpaceLocalStore.deleteModule(String(req.params.moduleId));
    }
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete module.' });
  }
});

// POST /api/learning-space/admin/chapters — Create or update chapter
learningSpaceRouter.post('/admin/chapters', async (req: Request, res: Response) => {
  try {
    const b = req.body || {};
    const id = String(b.id || `${b.subjectId}__chap-${Date.now()}`);
    if (!b.subjectId || !b.moduleId || !b.title) {
      return res.status(400).json({ success: false, message: 'subjectId, moduleId, and title are required.' });
    }
    if (isPostgresEnabled()) {
      await getPool().query(
        `INSERT INTO ls_chapters (id, module_id, subject_id, chapter_number, title, subheading, estimated_minutes, sort_order, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW())
         ON CONFLICT (id) DO UPDATE SET
           module_id = EXCLUDED.module_id,
           chapter_number = EXCLUDED.chapter_number,
           title = EXCLUDED.title,
           subheading = EXCLUDED.subheading,
           estimated_minutes = EXCLUDED.estimated_minutes,
           sort_order = EXCLUDED.sort_order,
           updated_at = NOW()`,
        [
          id,
          String(b.moduleId),
          String(b.subjectId),
          Number(b.chapterNumber || 1),
          String(b.title).trim(),
          String(b.subheading || '').trim(),
          Number(b.estimatedMinutes || 45),
          Number(b.sortOrder || 0),
        ]
      );
    } else {
      const saved = learningSpaceLocalStore.upsertChapter({
        id: b.id ? String(b.id) : undefined,
        subjectId: String(b.subjectId),
        moduleId: String(b.moduleId),
        chapterNumber: b.chapterNumber ? String(b.chapterNumber) : undefined,
        title: String(b.title).trim(),
        description: String(b.subheading || b.description || '').trim(),
        sortOrder: b.sortOrder !== undefined ? Number(b.sortOrder) : undefined,
      });
      return res.json({ success: true, id: saved.id, chapter: saved });
    }
    return res.json({ success: true, id });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save chapter.' });
  }
});

// PUT /api/learning-space/admin/chapters/reorder
learningSpaceRouter.put('/admin/chapters/reorder', async (req: Request, res: Response) => {
  try {
    const { orderedIds } = req.body || {};
    if (isPostgresEnabled() && Array.isArray(orderedIds)) {
      const p = getPool();
      for (let i = 0; i < orderedIds.length; i++) {
        await p.query('UPDATE ls_chapters SET sort_order = $1, chapter_number = $2, updated_at = NOW() WHERE id = $3', [
          i,
          i + 1,
          String(orderedIds[i]),
        ]);
      }
    }
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to reorder chapters.' });
  }
});

// DELETE /api/learning-space/admin/chapters/:chapterId
learningSpaceRouter.delete('/admin/chapters/:chapterId', async (req: Request, res: Response) => {
  try {
    if (isPostgresEnabled()) {
      await getPool().query('DELETE FROM ls_chapters WHERE id = $1', [String(req.params.chapterId)]);
    } else {
      learningSpaceLocalStore.deleteChapter(String(req.params.chapterId));
    }
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete chapter.' });
  }
});

// PUT /api/learning-space/admin/chapters/:chapterId/resources/:resourceType
learningSpaceRouter.put('/admin/chapters/:chapterId/resources/:resourceType', async (req: Request, res: Response) => {
  try {
    const chapterId = String(req.params.chapterId || '');
    const resourceType = String(req.params.resourceType || '') as ServerResourceType;
    if (!VALID_RESOURCE_TYPES.includes(resourceType)) {
      return res.status(400).json({ success: false, message: 'Invalid resource type.' });
    }
    const { requiredPlan, isAvailable, payload } = req.body || {};

    if (isPostgresEnabled()) {
      await getPool().query(
        `INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6::jsonb,NOW())
         ON CONFLICT (chapter_id, resource_type) DO UPDATE SET
           required_plan = EXCLUDED.required_plan,
           is_available = EXCLUDED.is_available,
           payload = EXCLUDED.payload,
           updated_at = NOW()`,
        [
          `${chapterId}__${resourceType}`,
          chapterId,
          resourceType,
          requiredPlan || getDefaultRequiredPlanForResource(resourceType),
          isAvailable !== false,
          JSON.stringify(payload || {}),
        ]
      );
    } else {
      learningSpaceLocalStore.upsertResource({
        id: `${chapterId}__${resourceType}`,
        chapterId,
        resourceType,
        title: String(payload?.title || resourceType),
        payload: payload || {},
        status: isAvailable !== false ? 'published' : 'draft',
      });
    }

    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update resource.' });
  }
});

// PUT /api/learning-space/admin/subjects/:subjectId/toggles — Master ON/OFF toggles per subject
learningSpaceRouter.put('/admin/subjects/:subjectId/toggles', async (req: Request, res: Response) => {
  try {
    const subjectId = String(req.params.subjectId || '');
    const toggles = req.body?.resourceToggles || {};
    if (!subjectId) {
      return res.status(400).json({ success: false, message: 'subjectId is required.' });
    }

    if (!isPostgresEnabled()) {
      const updated = learningSpaceLocalStore.setSubjectToggles(subjectId, toggles);
      return res.json({ success: true, resourceToggles: updated });
    }

    const p = getPool();
    const cur = await p.query('SELECT metadata FROM ls_subjects WHERE id = $1 LIMIT 1', [subjectId]);
    const existingMeta = cur.rows[0]?.metadata || {};
    const merged = {
      video: true,
      notes: true,
      'revision-notes': true,
      pyqs: true,
      mcqs: true,
      ...(existingMeta.resourceToggles || {}),
      ...toggles,
    };
    const nextMeta = { ...existingMeta, resourceToggles: merged };
    await p.query('UPDATE ls_subjects SET metadata = $2::jsonb, updated_at = NOW() WHERE id = $1', [
      subjectId,
      JSON.stringify(nextMeta),
    ]);
    return res.json({ success: true, resourceToggles: merged });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update subject toggles.' });
  }
});

// PUT /api/learning-space/admin/chapters/:chapterId/toggles — Chapter-level ON/OFF toggles
learningSpaceRouter.put('/admin/chapters/:chapterId/toggles', async (req: Request, res: Response) => {
  try {
    const chapterId = String(req.params.chapterId || '');
    const toggles = req.body?.resourceToggles || {};
    if (!chapterId) {
      return res.status(400).json({ success: false, message: 'chapterId is required.' });
    }

    if (!isPostgresEnabled()) {
      const updated = learningSpaceLocalStore.setChapterToggles(chapterId, toggles);
      return res.json({ success: true, resourceToggles: updated });
    }

    const p = getPool();
    const cur = await p.query('SELECT entitlement_overrides FROM ls_chapters WHERE id = $1 LIMIT 1', [chapterId]);
    const existingOv = cur.rows[0]?.entitlement_overrides || {};
    const merged = {
      video: true,
      notes: true,
      'revision-notes': true,
      pyqs: true,
      mcqs: true,
      ...(existingOv.resourceToggles || {}),
      ...toggles,
    };
    const nextOv = { ...existingOv, resourceToggles: merged };
    await p.query('UPDATE ls_chapters SET entitlement_overrides = $2::jsonb, updated_at = NOW() WHERE id = $1', [
      chapterId,
      JSON.stringify(nextOv),
    ]);

    // Keep ls_chapter_resources.is_available in sync for each toggled type
    for (const rt of VALID_RESOURCE_TYPES) {
      if (typeof merged[rt] === 'boolean') {
        await p.query(
          `INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload, updated_at)
           VALUES ($1,$2,$3,$4,$5,'{}'::jsonb,NOW())
           ON CONFLICT (chapter_id, resource_type) DO UPDATE SET
             is_available = EXCLUDED.is_available,
             updated_at = NOW()`,
          [`${chapterId}__${rt}`, chapterId, rt, getDefaultRequiredPlanForResource(rt), merged[rt]]
        );
      }
    }

    return res.json({ success: true, resourceToggles: merged });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update chapter toggles.' });
  }
});

// GET /api/learning-space/admin/analytics — Subject, module & chapter completion analytics
learningSpaceRouter.get('/admin/analytics', async (_req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) {
      return res.json({ success: true, data: { subjects: [], totalLearners: 0 } });
    }
    const p = getPool();
    const [subs, mods, chaps, prog] = await Promise.all([
      p.query('SELECT id, name, paper_code FROM ls_subjects ORDER BY sort_order ASC'),
      p.query('SELECT id, subject_id, module_number, title FROM ls_modules ORDER BY sort_order ASC'),
      p.query('SELECT id, module_id, subject_id, chapter_number, title FROM ls_chapters ORDER BY sort_order ASC'),
      p.query('SELECT * FROM ls_student_progress'),
    ]);

    const uniqueLearners = new Set(prog.rows.map((r) => r.student_id)).size;

    const subjects = subs.rows.map((s) => {
      const sProg = prog.rows.filter((r) => r.subject_id === s.id);
      const sModules = mods.rows.filter((m) => m.subject_id === s.id).map((m) => {
        const mChaps = chaps.rows.filter((c) => c.module_id === m.id).map((c) => {
          const cProg = sProg.filter((r) => r.chapter_id === c.id);
          const avgPct = cProg.length > 0 ? Math.round(cProg.reduce((a, b) => a + Number(b.completion_pct || 0), 0) / cProg.length) : 0;
          const completedUsers = cProg.filter((r) => r.is_completed).length;
          return {
            chapterId: c.id,
            chapterNumber: c.chapter_number,
            title: c.title,
            learnersCount: cProg.length,
            completedUsers,
            avgCompletionPct: avgPct,
          };
        });
        const modAvg = mChaps.length > 0 ? Math.round(mChaps.reduce((a, b) => a + b.avgCompletionPct, 0) / mChaps.length) : 0;
        return {
          moduleId: m.id,
          moduleNumber: m.module_number,
          title: m.title,
          avgCompletionPct: modAvg,
          chapters: mChaps,
        };
      });
      const subAvg = sModules.length > 0 ? Math.round(sModules.reduce((a, b) => a + b.avgCompletionPct, 0) / sModules.length) : 0;
      const learnersInSubject = new Set(sProg.map((r) => r.student_id)).size;

      return {
        subjectId: s.id,
        name: s.name,
        paperCode: s.paper_code,
        learnersCount: learnersInSubject,
        avgCompletionPct: subAvg,
        modules: sModules,
      };
    });

    return res.json({ success: true, data: { totalLearners: uniqueLearners, subjects } });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load analytics.' });
  }
});
