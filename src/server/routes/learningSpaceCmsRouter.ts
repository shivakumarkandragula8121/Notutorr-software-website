import { Router, Request, Response } from 'express';
import mammoth from 'mammoth';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { learningSpaceLocalStore } from '../services/learningSpaceLocalStore';
import {
  evaluatePlanAccess,
  getDynamicPolicyMap,
  hasCmsCapability,
  normalizeServerPlanTier,
  recordAdminAudit,
  ServerPlanTier,
  ServerResourceType,
} from '../utils/entitlements';

export const learningSpaceCmsRouter = Router();

// ============================================================================
// 1. DASHBOARD STATS & HIERARCHY
// ============================================================================

learningSpaceCmsRouter.get('/dashboard', async (_req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) {
      const store = learningSpaceLocalStore.getAll();
      const activeSubjects = store.subjects.filter((s) => !s.isDeleted);
      const byType = (t: string) => store.resources.filter((r) => r.resourceType === t);
      return res.json({
        success: true,
        data: {
          totalSubjects: activeSubjects.length,
          totalModules: store.modules.length,
          totalChapters: store.chapters.length,
          totalVideos: byType('video').length,
          totalStudyMaterials: byType('notes').length,
          totalRevisionNotes: byType('revision-notes').length,
          totalPyqs: byType('pyqs').length,
          totalMcqs: byType('mcqs').length,
          publishedResources: store.resources.filter((r) => r.status === 'published').length,
          draftResources: store.resources.filter((r) => r.status !== 'published').length,
          examPapers: [
            { id: 'gs-1', name: 'GS Paper 1' },
            { id: 'gs-2', name: 'GS Paper 2' },
            { id: 'gs-3', name: 'GS Paper 3' },
            { id: 'gs-4', name: 'GS Paper 4' },
            { id: 'csat', name: 'CSAT / Essay' },
          ],
          recentAuditLogs: [],
        },
      });
    }
    const p = getPool();
    const [
      papers,
      subs,
      mods,
      chaps,
      vids,
      mats,
      revs,
      pyqs,
      mcqs,
      audits,
    ] = await Promise.all([
      p.query('SELECT * FROM ls_exam_papers ORDER BY sort_order ASC'),
      p.query('SELECT COUNT(*)::int AS cnt FROM ls_subjects'),
      p.query('SELECT COUNT(*)::int AS cnt FROM ls_modules'),
      p.query('SELECT COUNT(*)::int AS cnt FROM ls_chapters'),
      p.query("SELECT status, COUNT(*)::int AS cnt FROM ls_learning_videos GROUP BY status"),
      p.query("SELECT status, COUNT(*)::int AS cnt FROM ls_study_materials GROUP BY status"),
      p.query("SELECT status, COUNT(*)::int AS cnt FROM ls_revision_notes GROUP BY status"),
      p.query("SELECT status, COUNT(*)::int AS cnt FROM ls_pyq_questions GROUP BY status"),
      p.query("SELECT status, COUNT(*)::int AS cnt FROM ls_mcq_questions GROUP BY status"),
      p.query('SELECT * FROM ls_admin_audit_logs ORDER BY created_at DESC LIMIT 20'),
    ]);

    const sumStatus = (rows: any[]) => {
      let total = 0;
      let published = 0;
      let draft = 0;
      for (const r of rows) {
        const c = Number(r.cnt || 0);
        total += c;
        if (r.status === 'published') published += c;
        else if (r.status === 'draft') draft += c;
      }
      return { total, published, draft };
    };

    const vStat = sumStatus(vids.rows);
    const mStat = sumStatus(mats.rows);
    const rStat = sumStatus(revs.rows);
    const pStat = sumStatus(pyqs.rows);
    const qStat = sumStatus(mcqs.rows);

    return res.json({
      success: true,
      data: {
        totalSubjects: subs.rows[0]?.cnt || 0,
        totalModules: mods.rows[0]?.cnt || 0,
        totalChapters: chaps.rows[0]?.cnt || 0,
        totalVideos: vStat.total,
        totalStudyMaterials: mStat.total,
        totalRevisionNotes: rStat.total,
        totalPyqs: pStat.total,
        totalMcqs: qStat.total,
        publishedResources: vStat.published + mStat.published + rStat.published + pStat.published + qStat.published,
        draftResources: vStat.draft + mStat.draft + rStat.draft + pStat.draft + qStat.draft,
        examPapers: papers.rows,
        recentAuditLogs: audits.rows,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load dashboard.' });
  }
});

learningSpaceCmsRouter.get('/hierarchy', async (_req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) {
      const store = learningSpaceLocalStore.getAll();
      return res.json({
        success: true,
        data: {
          papers: [
            { id: 'gs-1', name: 'GS Paper 1' },
            { id: 'gs-2', name: 'GS Paper 2' },
            { id: 'gs-3', name: 'GS Paper 3' },
            { id: 'gs-4', name: 'GS Paper 4' },
            { id: 'csat', name: 'CSAT / Essay' },
          ],
          subjects: store.subjects
            .filter((s) => !s.isDeleted)
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map((s) => ({
              id: s.id,
              name: s.name,
              paper_name: s.paperName,
              paper_number: s.paperNumber,
              paper_code: s.paperCode,
              track: s.track || (s.id.startsWith('opt-') ? 'optional' : s.id.startsWith('ncert-') ? 'ncert' : 'study-material'),
              class_range: s.classRange || '',
              estimated_hours: s.estimatedHours,
              sort_order: s.sortOrder,
              is_published: s.isPublished,
            })),
          modules: store.modules.map((m) => ({
            id: m.id,
            subject_id: m.subjectId,
            module_number: m.moduleNumber,
            title: m.title,
            description: m.description,
            estimated_hours: m.estimatedHours,
            sort_order: m.sortOrder,
          })),
          chapters: store.chapters.map((c) => ({
            id: c.id,
            subject_id: c.subjectId,
            module_id: c.moduleId,
            chapter_number: c.chapterNumber,
            title: c.title,
            subheading: c.description,
            sort_order: c.sortOrder,
          })),
        },
      });
    }
    const p = getPool();
    const [papers, subs, mods, chaps] = await Promise.all([
      p.query('SELECT * FROM ls_exam_papers ORDER BY sort_order ASC'),
      p.query("SELECT * FROM ls_subjects WHERE (metadata->>'isDeleted') IS DISTINCT FROM 'true' ORDER BY sort_order ASC, name ASC"),
      p.query('SELECT * FROM ls_modules ORDER BY sort_order ASC, module_number ASC'),
      p.query('SELECT * FROM ls_chapters ORDER BY sort_order ASC, chapter_number ASC'),
    ]);
    return res.json({
      success: true,
      data: {
        papers: papers.rows,
        subjects: subs.rows,
        modules: mods.rows,
        chapters: chaps.rows,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load hierarchy.' });
  }
});

// ============================================================================
// 2. VIDEO LECTURES CRUD
// ============================================================================

learningSpaceCmsRouter.get('/videos', async (req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) {
      const { subjectId, moduleId, chapterId, status, search } = req.query;
      const items = learningSpaceLocalStore.getResources({
        resourceType: 'video',
        subjectId: subjectId ? String(subjectId) : undefined,
        moduleId: moduleId ? String(moduleId) : undefined,
        chapterId: chapterId ? String(chapterId) : undefined,
        status: status ? String(status) : undefined,
        search: search ? String(search) : undefined,
      });
      return res.json({
        success: true,
        data: items.map((r) => ({
          id: r.id,
          subject_id: r.payload?.subjectId || '',
          module_id: r.payload?.moduleId || '',
          chapter_id: r.chapterId,
          title: r.title,
          description: r.payload?.description || '',
          faculty: r.payload?.faculty || 'Notutorr IAS Faculty',
          duration: r.payload?.duration || '45:00',
          thumbnail_url: r.payload?.thumbnailUrl || '',
          video_source: r.payload?.videoUrl || r.payload?.videoSource || '',
          status: r.status,
          updated_at: r.updatedAt,
        })),
      });
    }
    const { subjectId, moduleId, chapterId, status, search } = req.query;
    const clauses: string[] = [];
    const params: any[] = [];
    if (subjectId) { params.push(subjectId); clauses.push(`subject_id = $${params.length}`); }
    if (moduleId) { params.push(moduleId); clauses.push(`module_id = $${params.length}`); }
    if (chapterId) { params.push(chapterId); clauses.push(`chapter_id = $${params.length}`); }
    if (status) { params.push(status); clauses.push(`status = $${params.length}`); }
    if (search) { params.push(`%${search}%`); clauses.push(`(title ILIKE $${params.length} OR description ILIKE $${params.length})`); }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await getPool().query(`SELECT * FROM ls_learning_videos ${where} ORDER BY sort_order ASC, created_at DESC`, params);
    return res.json({ success: true, data: rows.rows });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load videos.' });
  }
});

learningSpaceCmsRouter.post('/videos', async (req: Request, res: Response) => {
  try {
    if (!hasCmsCapability(req, 'edit_content')) {
      return res.status(403).json({ success: false, message: 'Role lacks content editing permission.' });
    }
    const b = req.body || {};
    if (!b.subjectId || !b.moduleId || !b.chapterId || !b.title) {
      return res.status(400).json({ success: false, message: 'subjectId, moduleId, chapterId, and title are required.' });
    }
    const status = b.status === 'published' && !hasCmsCapability(req, 'publish_content') ? 'draft' : (b.status || 'draft');
    const id = String(b.id || `vid-${Date.now()}`);
    const adminUser = (req as any).adminUser || 'admin';
    if (!isPostgresEnabled()) {
      learningSpaceLocalStore.upsertResource({
        id,
        chapterId: String(b.chapterId),
        resourceType: 'video',
        title: String(b.title).trim(),
        status: status === 'published' ? 'published' : 'draft',
        payload: {
          subjectId: b.subjectId,
          moduleId: b.moduleId,
          title: String(b.title).trim(),
          description: b.description || '',
          faculty: b.faculty || 'Notutorr IAS Faculty',
          facultyDesignation: 'Notutorr IAS Faculty',
          duration: b.duration || '45:00',
          thumbnailUrl: b.thumbnailUrl || '',
          videoUrl: b.videoSource || '',
          videoSource: b.videoSource || '',
          chapters: b.chapters || [],
          hasAccess: true,
        },
      });
      return res.json({ success: true, id });
    }
    await getPool().query(
      `INSERT INTO ls_learning_videos (
         id, subject_id, module_id, chapter_id, title, description, faculty,
         duration, thumbnail_url, video_source, storage_key, chapters_json,
         sort_order, status, allowed_plans, last_modified_by, updated_at
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13,$14,$15::jsonb,$16,NOW())
       ON CONFLICT (id) DO UPDATE SET
         subject_id=EXCLUDED.subject_id, module_id=EXCLUDED.module_id, chapter_id=EXCLUDED.chapter_id,
         title=EXCLUDED.title, description=EXCLUDED.description, faculty=EXCLUDED.faculty,
         duration=EXCLUDED.duration, thumbnail_url=EXCLUDED.thumbnail_url, video_source=EXCLUDED.video_source,
         storage_key=EXCLUDED.storage_key, chapters_json=EXCLUDED.chapters_json,
         sort_order=EXCLUDED.sort_order, status=EXCLUDED.status, allowed_plans=EXCLUDED.allowed_plans,
         version=ls_learning_videos.version + 1, last_modified_by=EXCLUDED.last_modified_by, updated_at=NOW()`,
      [
        id, b.subjectId, b.moduleId, b.chapterId, String(b.title).trim(),
        b.description || '', b.faculty || 'Notutorr IAS Faculty', b.duration || '45:00',
        b.thumbnailUrl || '', b.videoSource || '', b.storageKey || '',
        JSON.stringify(b.chapters || []), Number(b.sortOrder || 0), status,
        b.allowedPlans ? JSON.stringify(b.allowedPlans) : null, adminUser,
      ]
    );
    await recordAdminAudit(req, b.id ? 'update_video' : 'create_video', 'video', id, { title: b.title, status });
    return res.json({ success: true, id });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save video.' });
  }
});

learningSpaceCmsRouter.delete('/videos/:id', async (req: Request, res: Response) => {
  try {
    if (!hasCmsCapability(req, 'publish_content')) {
      return res.status(403).json({ success: false, message: 'Insufficient role permissions to delete.' });
    }
    const id = String(req.params.id);
    if (!isPostgresEnabled()) {
      learningSpaceLocalStore.deleteResource(id);
      return res.json({ success: true });
    }
    await getPool().query('DELETE FROM ls_learning_videos WHERE id = $1', [id]);
    await recordAdminAudit(req, 'delete_video', 'video', id);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete video.' });
  }
});

// ============================================================================
// 3. STUDY MATERIALS & DOCX IMPORT + VERSION HISTORY
// ============================================================================

learningSpaceCmsRouter.post('/materials/upload-file', async (req: Request, res: Response) => {
  try {
    const { fileName, base64 } = req.body || {};
    if (!base64 || !fileName) {
      return res.status(400).json({ success: false, message: 'fileName and base64 payload are required.' });
    }
    const cleanBase64 = String(base64).includes(',') ? String(base64).split(',')[1] : String(base64);
    const buffer = Buffer.from(cleanBase64, 'base64');
    if (buffer.length > 25 * 1024 * 1024) {
      return res.status(413).json({ success: false, message: 'File exceeds 25 MB limit.' });
    }
    const saved = learningSpaceLocalStore.saveUploadedDocument(String(fileName), buffer);
    return res.json({
      success: true,
      fileId: saved.fileId,
      fileUrl: saved.fileUrl,
      fileType: saved.fileType,
      fileName: String(fileName),
      sizeBytes: saved.sizeBytes,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to upload document.' });
  }
});

learningSpaceCmsRouter.post('/materials/import-docx', async (req: Request, res: Response) => {
  try {
    const { base64 } = req.body || {};
    if (!base64) return res.status(400).json({ success: false, message: 'base64 DOCX payload required.' });
    const cleanBase64 = String(base64).includes(',') ? String(base64).split(',')[1] : String(base64);
    const buffer = Buffer.from(cleanBase64, 'base64');
    const result = await mammoth.convertToHtml({ buffer });
    return res.json({
      success: true,
      html: result.value,
      messages: result.messages,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to parse DOCX.' });
  }
});

learningSpaceCmsRouter.get('/materials', async (req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) {
      const { subjectId, moduleId, chapterId, status, search } = req.query;
      const items = learningSpaceLocalStore.getResources({
        resourceType: 'notes',
        subjectId: subjectId ? String(subjectId) : undefined,
        moduleId: moduleId ? String(moduleId) : undefined,
        chapterId: chapterId ? String(chapterId) : undefined,
        status: status ? String(status) : undefined,
        search: search ? String(search) : undefined,
      });
      return res.json({
        success: true,
        data: items.map((r) => ({
          id: r.id,
          subject_id: r.payload?.subjectId || '',
          module_id: r.payload?.moduleId || '',
          chapter_id: r.chapterId,
          title: r.title,
          description: r.payload?.description || '',
          keywords: r.payload?.keywords || '',
          html_content: r.payload?.htmlContent || '',
          header_text: r.payload?.headerText || 'NOTUTORR IAS ACADEMY · UPSC CSE',
          footer_text: r.payload?.footerText || 'Confidential Study Material · Read-Only Student Copy',
          pdf_url: r.payload?.pdfUrl || '',
          source_docx_name: r.payload?.sourceDocxName || '',
          status: r.status,
          updated_at: r.updatedAt,
        })),
      });
    }
    const { subjectId, moduleId, chapterId, status, search } = req.query;
    const clauses: string[] = [];
    const params: any[] = [];
    if (subjectId) { params.push(subjectId); clauses.push(`subject_id = $${params.length}`); }
    if (moduleId) { params.push(moduleId); clauses.push(`module_id = $${params.length}`); }
    if (chapterId) { params.push(chapterId); clauses.push(`chapter_id = $${params.length}`); }
    if (status) { params.push(status); clauses.push(`status = $${params.length}`); }
    if (search) { params.push(`%${search}%`); clauses.push(`(title ILIKE $${params.length} OR keywords ILIKE $${params.length})`); }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await getPool().query(`SELECT * FROM ls_study_materials ${where} ORDER BY sort_order ASC, updated_at DESC`, params);
    return res.json({ success: true, data: rows.rows });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load study materials.' });
  }
});

learningSpaceCmsRouter.post('/materials', async (req: Request, res: Response) => {
  try {
    if (!hasCmsCapability(req, 'edit_content')) {
      return res.status(403).json({ success: false, message: 'Role lacks content editing permission.' });
    }
    const b = req.body || {};
    if (!b.subjectId || !b.moduleId || !b.chapterId || !b.title) {
      return res.status(400).json({ success: false, message: 'subjectId, moduleId, chapterId, and title are required.' });
    }
    const status = b.status === 'published' && !hasCmsCapability(req, 'publish_content') ? 'draft' : (b.status || 'draft');
    const id = String(b.id || `mat-${Date.now()}`);
    const adminUser = (req as any).adminUser || 'admin';
    if (!isPostgresEnabled()) {
      learningSpaceLocalStore.upsertResource({
        id,
        chapterId: String(b.chapterId),
        resourceType: 'notes',
        title: String(b.title).trim(),
        status: status === 'published' ? 'published' : 'draft',
        payload: {
          subjectId: b.subjectId,
          moduleId: b.moduleId,
          title: String(b.title).trim(),
          description: b.description || '',
          keywords: b.keywords || '',
          htmlContent: b.htmlContent || '',
          headerText: b.headerText || 'NOTUTORR IAS ACADEMY · UPSC CSE',
          footerText: b.footerText || 'Confidential Study Material · Read-Only Student Copy',
          pdfUrl: b.pdfUrl || '',
          sourceDocxName: b.sourceDocxName || '',
        },
      });
      return res.json({ success: true, id, version: 1 });
    }
    const p = getPool();

    const upRes = await p.query(
      `INSERT INTO ls_study_materials (
         id, subject_id, module_id, chapter_id, title, description, keywords,
         html_content, header_text, footer_text, pdf_url, source_docx_name,
         sort_order, status, allowed_plans, last_modified_by, updated_at
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15::jsonb,$16,NOW())
       ON CONFLICT (id) DO UPDATE SET
         subject_id=EXCLUDED.subject_id, module_id=EXCLUDED.module_id, chapter_id=EXCLUDED.chapter_id,
         title=EXCLUDED.title, description=EXCLUDED.description, keywords=EXCLUDED.keywords,
         html_content=EXCLUDED.html_content, header_text=EXCLUDED.header_text, footer_text=EXCLUDED.footer_text,
         pdf_url=EXCLUDED.pdf_url, source_docx_name=EXCLUDED.source_docx_name,
         sort_order=EXCLUDED.sort_order, status=EXCLUDED.status, allowed_plans=EXCLUDED.allowed_plans,
         version=ls_study_materials.version + 1, last_modified_by=EXCLUDED.last_modified_by, updated_at=NOW()
       RETURNING version`,
      [
        id, b.subjectId, b.moduleId, b.chapterId, String(b.title).trim(),
        b.description || '', b.keywords || '', b.htmlContent || '',
        b.headerText || 'NOTUTORR IAS ACADEMY · UPSC CSE',
        b.footerText || 'Confidential Study Material · Read-Only Student Copy',
        b.pdfUrl || '', b.sourceDocxName || '',
        Number(b.sortOrder || 0), status,
        b.allowedPlans ? JSON.stringify(b.allowedPlans) : null, adminUser,
      ]
    );

    const ver = upRes.rows[0]?.version || 1;
    await p.query(
      `INSERT INTO ls_document_versions (id, document_id, doc_type, version_number, title, content_snapshot, modified_by)
       VALUES ($1,$2,'study_material',$3,$4,$5::jsonb,$6)`,
      [
        `ver-${id}-v${ver}-${Date.now()}`,
        id,
        ver,
        b.title,
        JSON.stringify({ htmlContent: b.htmlContent || '', headerText: b.headerText, footerText: b.footerText }),
        adminUser,
      ]
    );

    await recordAdminAudit(req, b.id ? 'update_material' : 'create_material', 'study_material', id, { title: b.title, version: ver, status });
    return res.json({ success: true, id, version: ver });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save study material.' });
  }
});

learningSpaceCmsRouter.get('/materials/:id/versions', async (req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) {
      return res.json({ success: true, data: [] });
    }
    const rows = await getPool().query(
      "SELECT * FROM ls_document_versions WHERE document_id = $1 AND doc_type = 'study_material' ORDER BY version_number DESC LIMIT 20",
      [String(req.params.id)]
    );
    return res.json({ success: true, data: rows.rows });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load versions.' });
  }
});

learningSpaceCmsRouter.delete('/materials/:id', async (req: Request, res: Response) => {
  try {
    if (!hasCmsCapability(req, 'publish_content')) {
      return res.status(403).json({ success: false, message: 'Insufficient role permissions.' });
    }
    const id = String(req.params.id);
    if (!isPostgresEnabled()) {
      learningSpaceLocalStore.deleteResource(id);
      return res.json({ success: true });
    }
    await getPool().query('DELETE FROM ls_study_materials WHERE id = $1', [id]);
    await recordAdminAudit(req, 'delete_material', 'study_material', id);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete material.' });
  }
});

// ============================================================================
// 4. QUICK REVISION NOTES CRUD & VERSIONS
// ============================================================================

learningSpaceCmsRouter.get('/revision-notes', async (req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) {
      const { subjectId, moduleId, chapterId, status, search } = req.query;
      const items = learningSpaceLocalStore.getResources({
        resourceType: 'revision-notes',
        subjectId: subjectId ? String(subjectId) : undefined,
        moduleId: moduleId ? String(moduleId) : undefined,
        chapterId: chapterId ? String(chapterId) : undefined,
        status: status ? String(status) : undefined,
        search: search ? String(search) : undefined,
      });
      return res.json({
        success: true,
        data: items.map((r) => ({
          id: r.id,
          subject_id: r.payload?.subjectId || '',
          module_id: r.payload?.moduleId || '',
          chapter_id: r.chapterId,
          title: r.title,
          summary: r.payload?.summary || '',
          sections_json: r.payload?.sections || [],
          html_content: r.payload?.htmlContent || '',
          status: r.status,
          updated_at: r.updatedAt,
        })),
      });
    }
    const { subjectId, moduleId, chapterId, status, search } = req.query;
    const clauses: string[] = [];
    const params: any[] = [];
    if (subjectId) { params.push(subjectId); clauses.push(`subject_id = $${params.length}`); }
    if (moduleId) { params.push(moduleId); clauses.push(`module_id = $${params.length}`); }
    if (chapterId) { params.push(chapterId); clauses.push(`chapter_id = $${params.length}`); }
    if (status) { params.push(status); clauses.push(`status = $${params.length}`); }
    if (search) { params.push(`%${search}%`); clauses.push(`(title ILIKE $${params.length} OR summary ILIKE $${params.length})`); }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await getPool().query(`SELECT * FROM ls_revision_notes ${where} ORDER BY sort_order ASC, updated_at DESC`, params);
    return res.json({ success: true, data: rows.rows });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load revision notes.' });
  }
});

learningSpaceCmsRouter.post('/revision-notes', async (req: Request, res: Response) => {
  try {
    if (!hasCmsCapability(req, 'edit_content')) {
      return res.status(403).json({ success: false, message: 'Role lacks content editing permission.' });
    }
    const b = req.body || {};
    if (!b.subjectId || !b.moduleId || !b.chapterId || !b.title) {
      return res.status(400).json({ success: false, message: 'subjectId, moduleId, chapterId, and title are required.' });
    }
    const status = b.status === 'published' && !hasCmsCapability(req, 'publish_content') ? 'draft' : (b.status || 'draft');
    const id = String(b.id || `rev-${Date.now()}`);
    const adminUser = (req as any).adminUser || 'admin';
    if (!isPostgresEnabled()) {
      learningSpaceLocalStore.upsertResource({
        id,
        chapterId: String(b.chapterId),
        resourceType: 'revision-notes',
        title: String(b.title).trim(),
        status: status === 'published' ? 'published' : 'draft',
        payload: {
          subjectId: b.subjectId,
          moduleId: b.moduleId,
          title: String(b.title).trim(),
          summary: b.summary || '',
          sections: b.sections || [],
          htmlContent: b.htmlContent || '',
        },
      });
      return res.json({ success: true, id, version: 1 });
    }
    const p = getPool();

    const upRes = await p.query(
      `INSERT INTO ls_revision_notes (
         id, subject_id, module_id, chapter_id, title, summary, sections_json, html_content,
         sort_order, status, allowed_plans, last_modified_by, updated_at
       ) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10,$11::jsonb,$12,NOW())
       ON CONFLICT (id) DO UPDATE SET
         subject_id=EXCLUDED.subject_id, module_id=EXCLUDED.module_id, chapter_id=EXCLUDED.chapter_id,
         title=EXCLUDED.title, summary=EXCLUDED.summary, sections_json=EXCLUDED.sections_json,
         html_content=EXCLUDED.html_content, sort_order=EXCLUDED.sort_order,
         status=EXCLUDED.status, allowed_plans=EXCLUDED.allowed_plans,
         version=ls_revision_notes.version + 1, last_modified_by=EXCLUDED.last_modified_by, updated_at=NOW()
       RETURNING version`,
      [
        id, b.subjectId, b.moduleId, b.chapterId, String(b.title).trim(),
        b.summary || '', JSON.stringify(b.sections || []), b.htmlContent || '',
        Number(b.sortOrder || 0), status,
        b.allowedPlans ? JSON.stringify(b.allowedPlans) : null, adminUser,
      ]
    );
    const ver = upRes.rows[0]?.version || 1;
    await recordAdminAudit(req, b.id ? 'update_revision_note' : 'create_revision_note', 'revision_note', id, { title: b.title, version: ver, status });
    return res.json({ success: true, id, version: ver });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save revision notes.' });
  }
});

learningSpaceCmsRouter.delete('/revision-notes/:id', async (req: Request, res: Response) => {
  try {
    if (!hasCmsCapability(req, 'publish_content')) {
      return res.status(403).json({ success: false, message: 'Insufficient role permissions.' });
    }
    const id = String(req.params.id);
    if (!isPostgresEnabled()) {
      learningSpaceLocalStore.deleteResource(id);
      return res.json({ success: true });
    }
    await getPool().query('DELETE FROM ls_revision_notes WHERE id = $1', [id]);
    await recordAdminAudit(req, 'delete_revision_note', 'revision_note', id);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete revision note.' });
  }
});

// ============================================================================
// 5. PYQ MANAGEMENT CRUD
// ============================================================================

learningSpaceCmsRouter.get('/pyqs', async (req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) {
      const { subjectId, moduleId, chapterId, status, search } = req.query;
      const items = learningSpaceLocalStore.getResources({
        resourceType: 'pyqs',
        subjectId: subjectId ? String(subjectId) : undefined,
        moduleId: moduleId ? String(moduleId) : undefined,
        chapterId: chapterId ? String(chapterId) : undefined,
        status: status ? String(status) : undefined,
        search: search ? String(search) : undefined,
      });
      return res.json({
        success: true,
        data: items.map((r) => ({
          id: r.id,
          subject_id: r.payload?.subjectId || '',
          module_id: r.payload?.moduleId || '',
          chapter_id: r.chapterId,
          paper: r.payload?.paper || 'GS Paper 1',
          exam_year: r.payload?.examYear || 2024,
          exam_stage: r.payload?.examStage || 'prelims',
          statement: r.payload?.statement || r.title,
          options_json: r.payload?.options || [],
          correct_option: r.payload?.correctOption || 0,
          explanation: r.payload?.explanation || '',
          model_answer: r.payload?.modelAnswer || '',
          marks: r.payload?.marks || 2,
          word_limit: r.payload?.wordLimit || 150,
          difficulty: r.payload?.difficulty || 'Moderate',
          status: r.status,
          updated_at: r.updatedAt,
        })),
      });
    }
    const { subjectId, moduleId, chapterId, examStage, examYear, status, search } = req.query;
    const clauses: string[] = [];
    const params: any[] = [];
    if (subjectId) { params.push(subjectId); clauses.push(`subject_id = $${params.length}`); }
    if (moduleId) { params.push(moduleId); clauses.push(`module_id = $${params.length}`); }
    if (chapterId) { params.push(chapterId); clauses.push(`chapter_id = $${params.length}`); }
    if (examStage) { params.push(examStage); clauses.push(`exam_stage = $${params.length}`); }
    if (examYear) { params.push(Number(examYear)); clauses.push(`exam_year = $${params.length}`); }
    if (status) { params.push(status); clauses.push(`status = $${params.length}`); }
    if (search) { params.push(`%${search}%`); clauses.push(`statement ILIKE $${params.length}`); }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await getPool().query(`SELECT * FROM ls_pyq_questions ${where} ORDER BY exam_year DESC, sort_order ASC`, params);
    return res.json({ success: true, data: rows.rows });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load PYQs.' });
  }
});

learningSpaceCmsRouter.post('/pyqs', async (req: Request, res: Response) => {
  try {
    if (!hasCmsCapability(req, 'edit_content')) {
      return res.status(403).json({ success: false, message: 'Role lacks content editing permission.' });
    }
    const b = req.body || {};
    if (!b.subjectId || !b.moduleId || !b.chapterId || !b.statement) {
      return res.status(400).json({ success: false, message: 'subjectId, moduleId, chapterId, and statement are required.' });
    }
    const status = b.status === 'published' && !hasCmsCapability(req, 'publish_content') ? 'draft' : (b.status || 'draft');
    const id = String(b.id || `pyq-${Date.now()}`);
    const adminUser = (req as any).adminUser || 'admin';
    if (!isPostgresEnabled()) {
      learningSpaceLocalStore.upsertResource({
        id,
        chapterId: String(b.chapterId),
        resourceType: 'pyqs',
        title: String(b.statement).trim().slice(0, 100),
        status: status === 'published' ? 'published' : 'draft',
        payload: {
          subjectId: b.subjectId,
          moduleId: b.moduleId,
          paper: b.paper || 'GS Paper 1',
          examYear: Number(b.examYear || 2024),
          examStage: b.examStage || 'prelims',
          questionType: b.questionType || 'objective',
          statement: String(b.statement).trim(),
          options: b.options || [],
          correctOption: Number(b.correctOption || 0),
          explanation: b.explanation || '',
          modelAnswer: b.modelAnswer || '',
          marks: Number(b.marks || 2),
          wordLimit: Number(b.wordLimit || 150),
          difficulty: b.difficulty || 'Moderate',
          tags: b.tags || [],
        },
      });
      return res.json({ success: true, id });
    }
    await getPool().query(
      `INSERT INTO ls_pyq_questions (
         id, subject_id, module_id, chapter_id, paper, exam_year, exam_stage, question_type,
         statement, options_json, correct_option, explanation, model_answer,
         marks, word_limit, difficulty, tags_json, sort_order, status, allowed_plans, last_modified_by, updated_at
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11,$12,$13,$14,$15,$16,$17::jsonb,$18,$19,$20::jsonb,$21,NOW())
       ON CONFLICT (id) DO UPDATE SET
         subject_id=EXCLUDED.subject_id, module_id=EXCLUDED.module_id, chapter_id=EXCLUDED.chapter_id,
         paper=EXCLUDED.paper, exam_year=EXCLUDED.exam_year, exam_stage=EXCLUDED.exam_stage,
         question_type=EXCLUDED.question_type, statement=EXCLUDED.statement, options_json=EXCLUDED.options_json,
         correct_option=EXCLUDED.correct_option, explanation=EXCLUDED.explanation, model_answer=EXCLUDED.model_answer,
         marks=EXCLUDED.marks, word_limit=EXCLUDED.word_limit, difficulty=EXCLUDED.difficulty,
         tags_json=EXCLUDED.tags_json, sort_order=EXCLUDED.sort_order, status=EXCLUDED.status,
         allowed_plans=EXCLUDED.allowed_plans, version=ls_pyq_questions.version + 1,
         last_modified_by=EXCLUDED.last_modified_by, updated_at=NOW()`,
      [
        id, b.subjectId, b.moduleId, b.chapterId, b.paper || 'GS Paper 1',
        Number(b.examYear || 2024), b.examStage || 'prelims', b.questionType || 'objective',
        String(b.statement).trim(), JSON.stringify(b.options || []), Number(b.correctOption || 0),
        b.explanation || '', b.modelAnswer || '', Number(b.marks || 2), Number(b.wordLimit || 150),
        b.difficulty || 'Moderate', JSON.stringify(b.tags || []), Number(b.sortOrder || 0),
        status, b.allowedPlans ? JSON.stringify(b.allowedPlans) : null, adminUser,
      ]
    );
    await recordAdminAudit(req, b.id ? 'update_pyq' : 'create_pyq', 'pyq', id, { examYear: b.examYear, examStage: b.examStage, status });
    return res.json({ success: true, id });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save PYQ.' });
  }
});

learningSpaceCmsRouter.delete('/pyqs/:id', async (req: Request, res: Response) => {
  try {
    if (!hasCmsCapability(req, 'publish_content')) {
      return res.status(403).json({ success: false, message: 'Insufficient role permissions.' });
    }
    const id = String(req.params.id);
    if (!isPostgresEnabled()) {
      learningSpaceLocalStore.deleteResource(id);
      return res.json({ success: true });
    }
    await getPool().query('DELETE FROM ls_pyq_questions WHERE id = $1', [id]);
    await recordAdminAudit(req, 'delete_pyq', 'pyq', id);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete PYQ.' });
  }
});

// ============================================================================
// 6. MCQ MANAGEMENT CRUD & BULK IMPORT
// ============================================================================

learningSpaceCmsRouter.get('/mcqs', async (req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) {
      const { subjectId, moduleId, chapterId, status, search } = req.query;
      const items = learningSpaceLocalStore.getResources({
        resourceType: 'mcqs',
        subjectId: subjectId ? String(subjectId) : undefined,
        moduleId: moduleId ? String(moduleId) : undefined,
        chapterId: chapterId ? String(chapterId) : undefined,
        status: status ? String(status) : undefined,
        search: search ? String(search) : undefined,
      });
      return res.json({
        success: true,
        data: items.map((r) => ({
          id: r.id,
          subject_id: r.payload?.subjectId || '',
          module_id: r.payload?.moduleId || '',
          chapter_id: r.chapterId,
          exam_stage: r.payload?.examStage || 'prelims',
          statement: r.payload?.statement || r.title,
          options_json: r.payload?.options || [],
          correct_option: r.payload?.correctOption || 0,
          explanation: r.payload?.explanation || '',
          difficulty: r.payload?.difficulty || 'Moderate',
          status: r.status,
          updated_at: r.updatedAt,
        })),
      });
    }
    const { subjectId, moduleId, chapterId, examStage, difficulty, status, search } = req.query;
    const clauses: string[] = [];
    const params: any[] = [];
    if (subjectId) { params.push(subjectId); clauses.push(`subject_id = $${params.length}`); }
    if (moduleId) { params.push(moduleId); clauses.push(`module_id = $${params.length}`); }
    if (chapterId) { params.push(chapterId); clauses.push(`chapter_id = $${params.length}`); }
    if (examStage) { params.push(examStage); clauses.push(`exam_stage = $${params.length}`); }
    if (difficulty) { params.push(difficulty); clauses.push(`difficulty = $${params.length}`); }
    if (status) { params.push(status); clauses.push(`status = $${params.length}`); }
    if (search) { params.push(`%${search}%`); clauses.push(`statement ILIKE $${params.length}`); }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await getPool().query(`SELECT * FROM ls_mcq_questions ${where} ORDER BY sort_order ASC, created_at DESC`, params);
    return res.json({ success: true, data: rows.rows });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load MCQs.' });
  }
});

learningSpaceCmsRouter.post('/mcqs', async (req: Request, res: Response) => {
  try {
    if (!hasCmsCapability(req, 'edit_content')) {
      return res.status(403).json({ success: false, message: 'Role lacks content editing permission.' });
    }
    const b = req.body || {};
    if (!b.subjectId || !b.moduleId || !b.chapterId || !b.statement) {
      return res.status(400).json({ success: false, message: 'subjectId, moduleId, chapterId, and statement are required.' });
    }
    const status = b.status === 'published' && !hasCmsCapability(req, 'publish_content') ? 'draft' : (b.status || 'draft');
    const id = String(b.id || `mcq-${Date.now()}`);
    const adminUser = (req as any).adminUser || 'admin';
    if (!isPostgresEnabled()) {
      learningSpaceLocalStore.upsertResource({
        id,
        chapterId: String(b.chapterId),
        resourceType: 'mcqs',
        title: String(b.statement).trim().slice(0, 100),
        status: status === 'published' ? 'published' : 'draft',
        payload: {
          subjectId: b.subjectId,
          moduleId: b.moduleId,
          examStage: b.examStage || 'prelims',
          statement: String(b.statement).trim(),
          options: b.options || [],
          correctOption: Number(b.correctOption || 0),
          explanation: b.explanation || '',
          optionExplanations: b.optionExplanations || [],
          difficulty: b.difficulty || 'Moderate',
          tags: b.tags || [],
        },
      });
      return res.json({ success: true, id });
    }
    await getPool().query(
      `INSERT INTO ls_mcq_questions (
         id, subject_id, module_id, chapter_id, exam_stage, statement,
         options_json, correct_option, explanation, option_explanations_json,
         difficulty, tags_json, sort_order, status, allowed_plans, last_modified_by, updated_at
       ) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10::jsonb,$11,$12::jsonb,$13,$14,$15::jsonb,$16,NOW())
       ON CONFLICT (id) DO UPDATE SET
         subject_id=EXCLUDED.subject_id, module_id=EXCLUDED.module_id, chapter_id=EXCLUDED.chapter_id,
         exam_stage=EXCLUDED.exam_stage, statement=EXCLUDED.statement, options_json=EXCLUDED.options_json,
         correct_option=EXCLUDED.correct_option, explanation=EXCLUDED.explanation,
         option_explanations_json=EXCLUDED.option_explanations_json, difficulty=EXCLUDED.difficulty,
         tags_json=EXCLUDED.tags_json, sort_order=EXCLUDED.sort_order, status=EXCLUDED.status,
         allowed_plans=EXCLUDED.allowed_plans, version=ls_mcq_questions.version + 1,
         last_modified_by=EXCLUDED.last_modified_by, updated_at=NOW()`,
      [
        id, b.subjectId, b.moduleId, b.chapterId, b.examStage || 'prelims',
        String(b.statement).trim(), JSON.stringify(b.options || []), Number(b.correctOption || 0),
        b.explanation || '', JSON.stringify(b.optionExplanations || []),
        b.difficulty || 'Moderate', JSON.stringify(b.tags || []), Number(b.sortOrder || 0),
        status, b.allowedPlans ? JSON.stringify(b.allowedPlans) : null, adminUser,
      ]
    );
    await recordAdminAudit(req, b.id ? 'update_mcq' : 'create_mcq', 'mcq', id, { examStage: b.examStage, status });
    return res.json({ success: true, id });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save MCQ.' });
  }
});

learningSpaceCmsRouter.post('/mcqs/bulk-import', async (req: Request, res: Response) => {
  try {
    if (!hasCmsCapability(req, 'edit_content')) {
      return res.status(403).json({ success: false, message: 'Role lacks content editing permission.' });
    }
    const { items } = req.body || {};
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'items array is required.' });
    }
    const adminUser = (req as any).adminUser || 'admin';
    const client = await getPool().connect();
    let inserted = 0;
    try {
      await client.query('BEGIN');
      for (let i = 0; i < items.length; i++) {
        const b = items[i];
        if (!b.subjectId || !b.moduleId || !b.chapterId || !b.statement) continue;
        const id = `mcq-imp-${Date.now()}-${i}`;
        await client.query(
          `INSERT INTO ls_mcq_questions (
             id, subject_id, module_id, chapter_id, exam_stage, statement,
             options_json, correct_option, explanation, option_explanations_json,
             difficulty, tags_json, sort_order, status, last_modified_by
           ) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10::jsonb,$11,$12::jsonb,$13,$14,$15)`,
          [
            id, b.subjectId, b.moduleId, b.chapterId, b.examStage || 'prelims',
            String(b.statement).trim(), JSON.stringify(b.options || []), Number(b.correctOption || 0),
            b.explanation || '', JSON.stringify(b.optionExplanations || []),
            b.difficulty || 'Moderate', JSON.stringify(b.tags || []), i,
            b.status === 'published' && hasCmsCapability(req, 'publish_content') ? 'published' : 'draft',
            adminUser,
          ]
        );
        inserted += 1;
      }
      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
    await recordAdminAudit(req, 'bulk_import_mcqs', 'mcq', 'batch', { inserted });
    return res.json({ success: true, inserted });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Bulk import failed.' });
  }
});

learningSpaceCmsRouter.delete('/mcqs/:id', async (req: Request, res: Response) => {
  try {
    if (!hasCmsCapability(req, 'publish_content')) {
      return res.status(403).json({ success: false, message: 'Insufficient role permissions.' });
    }
    const id = String(req.params.id);
    if (!isPostgresEnabled()) {
      learningSpaceLocalStore.deleteResource(id);
      return res.json({ success: true });
    }
    await getPool().query('DELETE FROM ls_mcq_questions WHERE id = $1', [id]);
    await recordAdminAudit(req, 'delete_mcq', 'mcq', id);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete MCQ.' });
  }
});

// ============================================================================
// 7. SUBSCRIPTION ACCESS POLICIES & OVERRIDES + HISTORY
// ============================================================================

learningSpaceCmsRouter.get('/access-policies', async (_req: Request, res: Response) => {
  try {
    const policyMap = await getDynamicPolicyMap();
    if (!isPostgresEnabled()) {
      return res.json({ success: true, data: { policies: policyMap, history: [], overrides: [] } });
    }
    const p = getPool();
    const [hist, overrides] = await Promise.all([
      p.query('SELECT * FROM ls_access_policy_history ORDER BY created_at DESC LIMIT 15'),
      p.query('SELECT * FROM ls_resource_access_overrides ORDER BY updated_at DESC'),
    ]);
    return res.json({
      success: true,
      data: {
        policies: policyMap,
        history: hist.rows,
        overrides: overrides.rows,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load access policies.' });
  }
});

learningSpaceCmsRouter.put('/access-policies', async (req: Request, res: Response) => {
  try {
    if (!hasCmsCapability(req, 'manage_policies')) {
      return res.status(403).json({ success: false, message: 'Role lacks policy management permission.' });
    }
    const { policies } = req.body || {};
    if (!policies || typeof policies !== 'object') {
      return res.status(400).json({ success: false, message: 'policies object is required.' });
    }
    if (!isPostgresEnabled()) {
      return res.json({ success: true, version: 1, source: 'local-fallback' });
    }
    const adminUser = (req as any).adminUser || 'admin';
    const p = getPool();
    let maxVer = 1;

    for (const [rt, plans] of Object.entries(policies)) {
      if (!Array.isArray(plans)) continue;
      const r = await p.query(
        `INSERT INTO ls_resource_access_policies (resource_type, allowed_plans, version, updated_by, updated_at)
         VALUES ($1, $2::jsonb, 1, $3, NOW())
         ON CONFLICT (resource_type) DO UPDATE SET
           allowed_plans = EXCLUDED.allowed_plans,
           version = ls_resource_access_policies.version + 1,
           updated_by = EXCLUDED.updated_by,
           updated_at = NOW()
         RETURNING version`,
        [rt, JSON.stringify(plans), adminUser]
      );
      maxVer = Math.max(maxVer, Number(r.rows[0]?.version || 1));
    }

    await p.query(
      `INSERT INTO ls_access_policy_history (id, policy_snapshot, version, updated_by)
       VALUES ($1, $2::jsonb, $3, $4)`,
      [`pol-${Date.now()}`, JSON.stringify(policies), maxVer, adminUser]
    );

    await recordAdminAudit(req, 'update_access_policies', 'access_policy', 'global', { version: maxVer, policies });
    return res.json({ success: true, version: maxVer });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save access policies.' });
  }
});

learningSpaceCmsRouter.put('/access-overrides', async (req: Request, res: Response) => {
  try {
    if (!hasCmsCapability(req, 'manage_policies')) {
      return res.status(403).json({ success: false, message: 'Role lacks policy management permission.' });
    }
    const { resourceType, resourceId, allowedPlans } = req.body || {};
    if (!resourceType || !resourceId || !Array.isArray(allowedPlans)) {
      return res.status(400).json({ success: false, message: 'resourceType, resourceId, and allowedPlans are required.' });
    }
    const id = `ov-${resourceType}-${resourceId}`;
    if (!isPostgresEnabled()) {
      return res.json({ success: true, id, source: 'local-fallback' });
    }
    const adminUser = (req as any).adminUser || 'admin';
    await getPool().query(
      `INSERT INTO ls_resource_access_overrides (id, resource_type, resource_id, allowed_plans, updated_by, updated_at)
       VALUES ($1,$2,$3,$4::jsonb,$5,NOW())
       ON CONFLICT (resource_type, resource_id) DO UPDATE SET
         allowed_plans = EXCLUDED.allowed_plans,
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()`,
      [id, resourceType, resourceId, JSON.stringify(allowedPlans), adminUser]
    );
    await recordAdminAudit(req, 'upsert_access_override', 'access_override', id, { resourceType, resourceId, allowedPlans });
    return res.json({ success: true, id });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save override.' });
  }
});

learningSpaceCmsRouter.delete('/access-overrides/:id', async (req: Request, res: Response) => {
  try {
    if (!hasCmsCapability(req, 'manage_policies')) {
      return res.status(403).json({ success: false, message: 'Role lacks policy management permission.' });
    }
    const id = String(req.params.id);
    if (!isPostgresEnabled()) {
      return res.json({ success: true, source: 'local-fallback' });
    }
    await getPool().query('DELETE FROM ls_resource_access_overrides WHERE id = $1', [id]);
    await recordAdminAudit(req, 'delete_access_override', 'access_override', id);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete override.' });
  }
});

// ============================================================================
// 8. ADMIN PREVIEW ("VIEW AS STUDENT") & AUDIT LOGS
// ============================================================================

learningSpaceCmsRouter.get('/preview-student/:subjectId', async (req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) return res.json({ success: true, data: null });
    const subjectId = String(req.params.subjectId);
    const simulatedPlan: ServerPlanTier = normalizeServerPlanTier(String(req.query.plan || 'Free'));
    const p = getPool();

    const [subRes, modsRes, chapsRes, policyMap, overridesRes] = await Promise.all([
      p.query('SELECT * FROM ls_subjects WHERE id = $1 LIMIT 1', [subjectId]),
      p.query('SELECT * FROM ls_modules WHERE subject_id = $1 ORDER BY sort_order ASC', [subjectId]),
      p.query('SELECT * FROM ls_chapters WHERE subject_id = $1 ORDER BY sort_order ASC', [subjectId]),
      getDynamicPolicyMap(),
      p.query('SELECT resource_type, resource_id, allowed_plans FROM ls_resource_access_overrides'),
    ]);

    if (!subRes.rows[0]) return res.json({ success: true, data: null });

    const ovMap = new Map<string, any[]>();
    for (const ov of overridesRes.rows) {
      if (Array.isArray(ov.allowed_plans)) ovMap.set(`${ov.resource_type}::${ov.resource_id}`, ov.allowed_plans);
    }

    const resourceTypes: ServerResourceType[] = ['video', 'notes', 'revision-notes', 'pyqs', 'mcqs'];
    const modules = modsRes.rows.map((m) => ({
      id: m.id,
      moduleNumber: m.module_number,
      title: m.title,
      estimatedHours: Number(m.estimated_hours || 0),
      chapters: chapsRes.rows
        .filter((c) => c.module_id === m.id)
        .map((c) => {
          const accessSummary: Record<string, any> = {};
          for (const rt of resourceTypes) {
            const allowed = ovMap.get(`${rt}::${c.id}`) || policyMap[rt];
            accessSummary[rt] = evaluatePlanAccess(simulatedPlan, allowed, rt);
          }
          return {
            id: c.id,
            chapterNumber: c.chapter_number,
            title: c.title,
            subheading: c.subheading,
            access: accessSummary,
          };
        }),
    }));

    return res.json({
      success: true,
      simulatedPlan,
      data: {
        subject: subRes.rows[0],
        modules,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Preview failed.' });
  }
});

learningSpaceCmsRouter.get('/audit-logs', async (_req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) return res.json({ success: true, data: [] });
    const rows = await getPool().query('SELECT * FROM ls_admin_audit_logs ORDER BY created_at DESC LIMIT 50');
    return res.json({ success: true, data: rows.rows });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load audit logs.' });
  }
});
