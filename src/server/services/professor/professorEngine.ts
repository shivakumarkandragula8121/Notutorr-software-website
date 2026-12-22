import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';
import { getPool, isPostgresEnabled } from '../../database/pgAdapter';
import { learningSpaceLocalStore } from '../learningSpaceLocalStore';
import type {
  ProfessorGenerateRequest,
  ProfessorNotePackage,
  ProfessorNoteStatus,
  ProfessorResearchDossier,
} from '../../../types/professorAgent';
import { collectProfessorResearch } from './professorResearchCollector';
import {
  checkAgentPermission,
  createAgentTaskRecord,
  finishAgentTaskRecord,
  loadAgentsOverview,
  recordAgentAuditLog,
} from '../agents/agentsStore';
import {
  buildProfessorNotePrompt,
  compileProfessorNoteHtml,
  compileProfessorNoteMarkdown,
  PROFESSOR_AGENT_ID,
  PROFESSOR_PERSONA_HEADER,
} from './professorSkills';
import {
  getProfessorNoteById,
  loadProfessorSettings,
  saveProfessorNote,
} from './professorStore';

function getGeminiClient(): GoogleGenAI {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'none') {
    throw Object.assign(
      new Error('GEMINI_API_KEY is not configured in server .env. Add a valid Gemini API key to run Notutorr Professor.'),
      { statusCode: 400 },
    );
  }
  return new GoogleGenAI({ apiKey });
}

function cleanJsonResponse(text: string): string {
  return (text || '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
}

function computeQualityScore(note: Omit<ProfessorNotePackage, 'htmlContent' | 'markdownContent' | 'qualityScore'>): number {
  let score = 40;
  if (note.executiveOverview && note.executiveOverview.length >= 80) score += 8;
  if (note.staticFoundation.length >= 3) score += 12;
  else if (note.staticFoundation.length >= 1) score += 6;
  if (note.constitutionalLegalFramework.length >= 2) score += 8;
  if (note.currentAffairsLinkage.length >= 1) score += 5;
  if (note.comparisonTables.length >= 1) score += 6;
  if (note.diagramsAndFlowcharts.length >= 1) score += 6;
  if (note.prelimsPowerBullets.length >= 3 && note.prelimsTrapAlerts.length >= 1) score += 5;
  if (
    note.mainsValueAddition.dataAndReports.length >= 1 &&
    note.mainsValueAddition.wayForward.length >= 1
  ) {
    score += 5;
  }
  if (note.practiceMcqs.length >= 2 || note.practiceMainsQuestions.length >= 1) score += 3;
  if (note.quickRevisionBox.oneMinuteSummary.length >= 3) score += 2;
  return Math.min(100, score);
}

function normalizeGeneratedNote(
  parsed: any,
  req: ProfessorGenerateRequest,
  activeSkills: ProfessorNotePackage['skillsApplied'],
  actor: string,
  researchDossier?: ProfessorResearchDossier | null,
): ProfessorNotePackage {
  const now = new Date().toISOString();
  const id = `prof-note-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;

  const staticFoundation = Array.isArray(parsed?.staticFoundation)
    ? parsed.staticFoundation.map((s: any) => ({
        heading: String(s?.heading || 'Core Concept').trim(),
        summary: String(s?.summary || '').trim(),
        bulletPoints: Array.isArray(s?.bulletPoints)
          ? s.bulletPoints.map((b: any) => String(b).trim()).filter(Boolean)
          : [],
        keyTerms: Array.isArray(s?.keyTerms)
          ? s.keyTerms.map((k: any) => String(k).trim()).filter(Boolean)
          : [],
      }))
    : [];

  const comparisonTables = Array.isArray(parsed?.comparisonTables)
    ? parsed.comparisonTables
        .filter((t: any) => Array.isArray(t?.headers) && t.headers.length > 0)
        .map((t: any) => ({
          title: String(t.title || 'Comparative Matrix').trim(),
          headers: t.headers.map((h: any) => String(h).trim()),
          rows: Array.isArray(t.rows)
            ? t.rows.map((r: any) => (Array.isArray(r) ? r.map((c: any) => String(c).trim()) : []))
            : [],
        }))
    : [];

  const diagramsAndFlowcharts = Array.isArray(parsed?.diagramsAndFlowcharts)
    ? parsed.diagramsAndFlowcharts.map((d: any) => ({
        title: String(d?.title || 'Exam-Hall Framework').trim(),
        diagramType: (['Flowchart', 'Hub-and-Spoke', 'Timeline', 'Hierarchy', 'Cycle'].includes(d?.diagramType)
          ? d.diagramType
          : 'Flowchart') as ProfessorNotePackage['diagramsAndFlowcharts'][number]['diagramType'],
        asciiOrStructuredVisual: String(d?.asciiOrStructuredVisual || '').trim(),
        examUsageTip: String(d?.examUsageTip || 'Draw cleanly inside a box in Mains GS answers.').trim(),
      }))
    : [];

  const practiceMcqs = Array.isArray(parsed?.practiceMcqs)
    ? parsed.practiceMcqs.map((q: any) => ({
        question: String(q?.question || '').trim(),
        options: Array.isArray(q?.options) && q.options.length === 4 ? q.options.map(String) : ['1 only', '2 only', 'Both 1 and 2', 'Neither 1 nor 2'],
        correctIndex: typeof q?.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex <= 3 ? q.correctIndex : 0,
        explanation: String(q?.explanation || '').trim(),
        difficulty: (['Moderate', 'Tough', 'UPSC-Standard'].includes(q?.difficulty) ? q.difficulty : 'UPSC-Standard') as 'Moderate' | 'Tough' | 'UPSC-Standard',
      }))
    : [];

  const practiceMainsQuestions = Array.isArray(parsed?.practiceMainsQuestions)
    ? parsed.practiceMainsQuestions.map((q: any) => {
        const marks = q?.marks === 10 || q?.marks === 20 ? q.marks : 15;
        return {
          question: String(q?.question || '').trim(),
          marks: marks as 10 | 15 | 20,
          wordLimit: Number(q?.wordLimit) || (marks === 10 ? 150 : 250),
          directive: String(q?.directive || 'Critically Analyze').trim(),
          modelApproach: {
            introduction: String(q?.modelApproach?.introduction || '').trim(),
            bodyPoints: Array.isArray(q?.modelApproach?.bodyPoints)
              ? q.modelApproach.bodyPoints.map(String)
              : [],
            conclusion: String(q?.modelApproach?.conclusion || '').trim(),
          },
        };
      })
    : [];

  const baseNote = {
    id,
    title: String(parsed?.title || req.topic).trim(),
    subtitle: String(parsed?.subtitle || `UPSC CSE ${req.gsPaper} · ${req.subject} Master Notes`).trim(),
    subject: req.subject.trim(),
    gsPaper: req.gsPaper,
    syllabusSubtopic: String(parsed?.syllabusSubtopic || req.syllabusSubtopic || `${req.gsPaper} — ${req.subject}`).trim(),
    noteFormat: req.noteFormat || 'comprehensive-foundation',
    targetExamStage: req.targetExamStage || 'Prelims + Mains Integrated',
    readingTimeMinutes: Math.max(2, Math.min(45, Number(parsed?.readingTimeMinutes) || 8)),
    professorCredentialsTag: 'Notutorr Professor · 25+ Yrs UPSC Faculty (Ex-Vision IAS, Vajiram & Drishti Standard)',
    executiveOverview: String(parsed?.executiveOverview || '').trim(),
    whyInSpotlight: parsed?.whyInSpotlight ? String(parsed.whyInSpotlight).trim() : '',
    staticFoundation,
    constitutionalLegalFramework: Array.isArray(parsed?.constitutionalLegalFramework)
      ? parsed.constitutionalLegalFramework.map(String).filter(Boolean)
      : [],
    currentAffairsLinkage: Array.isArray(parsed?.currentAffairsLinkage)
      ? parsed.currentAffairsLinkage.map(String).filter(Boolean)
      : [],
    comparisonTables,
    diagramsAndFlowcharts,
    prelimsPowerBullets: Array.isArray(parsed?.prelimsPowerBullets)
      ? parsed.prelimsPowerBullets.map(String).filter(Boolean)
      : [],
    prelimsTrapAlerts: Array.isArray(parsed?.prelimsTrapAlerts)
      ? parsed.prelimsTrapAlerts.map(String).filter(Boolean)
      : [],
    mainsValueAddition: {
      dataAndReports: Array.isArray(parsed?.mainsValueAddition?.dataAndReports)
        ? parsed.mainsValueAddition.dataAndReports.map(String).filter(Boolean)
        : [],
      caseStudiesAndExamples: Array.isArray(parsed?.mainsValueAddition?.caseStudiesAndExamples)
        ? parsed.mainsValueAddition.caseStudiesAndExamples.map(String).filter(Boolean)
        : [],
      challengesAndCritique: Array.isArray(parsed?.mainsValueAddition?.challengesAndCritique)
        ? parsed.mainsValueAddition.challengesAndCritique.map(String).filter(Boolean)
        : [],
      wayForward: Array.isArray(parsed?.mainsValueAddition?.wayForward)
        ? parsed.mainsValueAddition.wayForward.map(String).filter(Boolean)
        : [],
    },
    pyqTrendAnalysis: {
      historicalTrend: String(parsed?.pyqTrendAnalysis?.historicalTrend || '').trim(),
      samplePyqThemes: Array.isArray(parsed?.pyqTrendAnalysis?.samplePyqThemes)
        ? parsed.pyqTrendAnalysis.samplePyqThemes.map(String).filter(Boolean)
        : [],
      predictedExamAngle: String(parsed?.pyqTrendAnalysis?.predictedExamAngle || '').trim(),
    },
    faqs: Array.isArray(parsed?.faqs)
      ? parsed.faqs
          .filter((f: any) => f?.question && f?.answer)
          .map((f: any) => ({ question: String(f.question).trim(), answer: String(f.answer).trim() }))
      : [],
    practiceMcqs,
    practiceMainsQuestions,
    quickRevisionBox: {
      oneMinuteSummary: Array.isArray(parsed?.quickRevisionBox?.oneMinuteSummary)
        ? parsed.quickRevisionBox.oneMinuteSummary.map(String).filter(Boolean)
        : [],
      keywordsToUnderline: Array.isArray(parsed?.quickRevisionBox?.keywordsToUnderline)
        ? parsed.quickRevisionBox.keywordsToUnderline.map(String).filter(Boolean)
        : [],
      mnemonics: Array.isArray(parsed?.quickRevisionBox?.mnemonics)
        ? parsed.quickRevisionBox.mnemonics.map(String).filter(Boolean)
        : [],
    },
    skillsApplied: activeSkills,
    researchDossier: researchDossier || null,
    status: 'Pending Approval' as ProfessorNoteStatus,
    version: 1,
    versionHistory: [
      {
        version: 1,
        updatedAt: now,
        updatedBy: `Notutorr Professor (assigned by ${actor})`,
        changeSummary: `Initial UPSC master note authored using ${activeSkills.length} Professor skills.`,
      },
    ],
    adminFeedback: '',
    publishedTarget: null,
    createdBy: actor,
    createdAt: now,
    updatedAt: now,
  };

  const qualityScore = computeQualityScore(baseNote);
  const fullWithoutCompiled = { ...baseNote, qualityScore };

  return {
    ...fullWithoutCompiled,
    htmlContent: compileProfessorNoteHtml(fullWithoutCompiled),
    markdownContent: compileProfessorNoteMarkdown(fullWithoutCompiled),
  };
}

export async function generateProfessorNotes(
  req: ProfessorGenerateRequest,
  actor = 'admin',
): Promise<{ note: ProfessorNotePackage; taskId: string; duration: string }> {
  const topic = String(req.topic || '').trim();
  const subject = String(req.subject || '').trim();
  if (!topic || !subject) {
    throw Object.assign(new Error('Topic title and Subject are required for Notutorr Professor.'), { statusCode: 400 });
  }

  // Enforce global emergency stop and agent operational/permission checks
  const overview = await loadAgentsOverview();
  if (overview.globalSettings.emergencyStopActive) {
    throw Object.assign(
      new Error('Cannot run Notutorr Professor while Emergency Stop All Agents is active.'),
      { statusCode: 423 },
    );
  }

  const perm = await checkAgentPermission(PROFESSOR_AGENT_ID, 'study_materials', 'Create');
  if (!perm.allowed) {
    throw Object.assign(
      new Error(`Notutorr Professor execution blocked: ${perm.reason}`),
      { statusCode: 403 },
    );
  }

  const settings = await loadProfessorSettings();
  const task = await createAgentTaskRecord({
    agentId: PROFESSOR_AGENT_ID,
    agentName: 'Notutorr Professor',
    taskName: `Author UPSC Notes: ${topic} (${req.gsPaper} · ${subject})`,
    taskStatus: 'Running',
  });

  const startedMs = Date.now();

  try {
    const ai = getGeminiClient();

    // Stage 1: 4-Tier Live Research Collector (Google Search Official Domains + Notutorr CA/PYQ Archive)
    const researchDossier = await collectProfessorResearch({
      ai,
      topic,
      subject,
      gsPaper: req.gsPaper,
      syllabusSubtopic: req.syllabusSubtopic,
      enableLiveWebSearch: req.enableLiveResearch !== false,
    });

    const { prompt, activeSkills } = buildProfessorNotePrompt(req, settings, researchDossier);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.28,
      },
    });

    const raw = cleanJsonResponse(response.text || '');
    const parsed = JSON.parse(raw);

    const note = normalizeGeneratedNote(parsed, req, activeSkills, actor, researchDossier);
    await saveProfessorNote(note);

    const duration = `${((Date.now() - startedMs) / 1000).toFixed(1)}s`;
    await finishAgentTaskRecord({
      taskId: task.id,
      agentId: PROFESSOR_AGENT_ID,
      taskStatus: 'Successful',
      executionDuration: duration,
    });

    await recordAgentAuditLog({
      agentId: PROFESSOR_AGENT_ID,
      agentName: 'Notutorr Professor',
      taskId: task.id,
      eventType: 'professor_notes_authored',
      description: `Authored "${note.title}" (${note.gsPaper} · ${note.subject}, Quality ${note.qualityScore}/100) using ${note.skillsApplied.length} skills & ${researchDossier.citations.length} verified sources.`,
      metadata: {
        noteId: note.id,
        subject: note.subject,
        gsPaper: note.gsPaper,
        noteFormat: note.noteFormat,
        qualityScore: note.qualityScore,
        liveSearchUsed: researchDossier.liveSearchUsed,
        citationsCount: researchDossier.citations.length,
        actor,
      },
    });

    return { note, taskId: task.id, duration };
  } catch (err: any) {
    const duration = `${((Date.now() - startedMs) / 1000).toFixed(1)}s`;
    await finishAgentTaskRecord({
      taskId: task.id,
      agentId: PROFESSOR_AGENT_ID,
      taskStatus: 'Failed',
      executionDuration: duration,
      errorDetails: err?.message || String(err),
    });
    await recordAgentAuditLog({
      agentId: PROFESSOR_AGENT_ID,
      agentName: 'Notutorr Professor',
      taskId: task.id,
      eventType: 'professor_notes_failed',
      description: `Failed authoring notes for "${topic}": ${err?.message || 'Unknown error'}`,
      metadata: { topic, subject, actor },
    });
    throw err;
  }
}

export async function refineProfessorNoteWithAi(
  noteId: string,
  instruction: string,
  actor = 'admin',
): Promise<ProfessorNotePackage> {
  const existing = await getProfessorNoteById(noteId);
  if (!existing) throw Object.assign(new Error('Professor note not found'), { statusCode: 404 });
  if (!instruction.trim()) {
    throw Object.assign(new Error('Refinement instruction is required.'), { statusCode: 400 });
  }

  const ai = getGeminiClient();
  const prompt = `${PROFESSOR_PERSONA_HEADER}

You previously authored the following UPSC note package (JSON):
${JSON.stringify({
  title: existing.title,
  subtitle: existing.subtitle,
  syllabusSubtopic: existing.syllabusSubtopic,
  executiveOverview: existing.executiveOverview,
  whyInSpotlight: existing.whyInSpotlight || '',
  staticFoundation: existing.staticFoundation,
  constitutionalLegalFramework: existing.constitutionalLegalFramework,
  currentAffairsLinkage: existing.currentAffairsLinkage,
  comparisonTables: existing.comparisonTables,
  diagramsAndFlowcharts: existing.diagramsAndFlowcharts,
  prelimsPowerBullets: existing.prelimsPowerBullets,
  prelimsTrapAlerts: existing.prelimsTrapAlerts,
  mainsValueAddition: existing.mainsValueAddition,
  pyqTrendAnalysis: existing.pyqTrendAnalysis,
  faqs: existing.faqs || [],
  practiceMcqs: existing.practiceMcqs,
  practiceMainsQuestions: existing.practiceMainsQuestions,
  quickRevisionBox: existing.quickRevisionBox,
})}

ADMIN EDITORIAL REFINEMENT REQUEST:
"${instruction.trim()}"

Apply this refinement thoroughly while preserving UPSC academic rigor and NEVER fabricating Articles, judgments, or statistics.
Return ONLY the updated JSON object with the exact same keys (no markdown fences).`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      temperature: 0.25,
    },
  });

  const parsed = JSON.parse(cleanJsonResponse(response.text || ''));
  const now = new Date().toISOString();
  const nextVersion = existing.version + 1;

  const mergedBase = {
    ...existing,
    title: String(parsed?.title || existing.title).trim(),
    subtitle: String(parsed?.subtitle || existing.subtitle).trim(),
    syllabusSubtopic: String(parsed?.syllabusSubtopic || existing.syllabusSubtopic).trim(),
    executiveOverview: String(parsed?.executiveOverview || existing.executiveOverview).trim(),
    whyInSpotlight: parsed?.whyInSpotlight !== undefined ? String(parsed.whyInSpotlight).trim() : (existing.whyInSpotlight || ''),
    staticFoundation: Array.isArray(parsed?.staticFoundation) ? parsed.staticFoundation : existing.staticFoundation,
    constitutionalLegalFramework: Array.isArray(parsed?.constitutionalLegalFramework)
      ? parsed.constitutionalLegalFramework
      : existing.constitutionalLegalFramework,
    currentAffairsLinkage: Array.isArray(parsed?.currentAffairsLinkage)
      ? parsed.currentAffairsLinkage
      : existing.currentAffairsLinkage,
    comparisonTables: Array.isArray(parsed?.comparisonTables) ? parsed.comparisonTables : existing.comparisonTables,
    diagramsAndFlowcharts: Array.isArray(parsed?.diagramsAndFlowcharts)
      ? parsed.diagramsAndFlowcharts
      : existing.diagramsAndFlowcharts,
    prelimsPowerBullets: Array.isArray(parsed?.prelimsPowerBullets)
      ? parsed.prelimsPowerBullets
      : existing.prelimsPowerBullets,
    prelimsTrapAlerts: Array.isArray(parsed?.prelimsTrapAlerts)
      ? parsed.prelimsTrapAlerts
      : existing.prelimsTrapAlerts,
    mainsValueAddition: parsed?.mainsValueAddition || existing.mainsValueAddition,
    pyqTrendAnalysis: parsed?.pyqTrendAnalysis || existing.pyqTrendAnalysis,
    faqs: Array.isArray(parsed?.faqs) ? parsed.faqs : (existing.faqs || []),
    practiceMcqs: Array.isArray(parsed?.practiceMcqs) ? parsed.practiceMcqs : existing.practiceMcqs,
    practiceMainsQuestions: Array.isArray(parsed?.practiceMainsQuestions)
      ? parsed.practiceMainsQuestions
      : existing.practiceMainsQuestions,
    quickRevisionBox: parsed?.quickRevisionBox || existing.quickRevisionBox,
    version: nextVersion,
    versionHistory: [
      {
        version: nextVersion,
        updatedAt: now,
        updatedBy: `Notutorr Professor (refined by ${actor})`,
        changeSummary: `AI Refinement: ${instruction.trim().slice(0, 140)}`,
      },
      ...existing.versionHistory,
    ],
    updatedAt: now,
  };

  const qualityScore = computeQualityScore(mergedBase);
  const finalNote: ProfessorNotePackage = {
    ...mergedBase,
    qualityScore,
    htmlContent: compileProfessorNoteHtml({ ...mergedBase, qualityScore }),
    markdownContent: compileProfessorNoteMarkdown({ ...mergedBase, qualityScore }),
  };

  await saveProfessorNote(finalNote);
  await recordAgentAuditLog({
    agentId: PROFESSOR_AGENT_ID,
    agentName: 'Notutorr Professor',
    eventType: 'professor_note_refined',
    description: `Refined "${finalNote.title}" to v${nextVersion} per admin instruction.`,
    metadata: { noteId, version: nextVersion, actor },
  });

  return finalNote;
}

export async function updateProfessorNoteApproval(
  noteId: string,
  status: ProfessorNoteStatus,
  feedback = '',
  actor = 'admin',
): Promise<ProfessorNotePackage> {
  const existing = await getProfessorNoteById(noteId);
  if (!existing) throw Object.assign(new Error('Professor note not found'), { statusCode: 404 });

  const now = new Date().toISOString();
  const updated: ProfessorNotePackage = {
    ...existing,
    status,
    adminFeedback: feedback || existing.adminFeedback,
    updatedAt: now,
    versionHistory: [
      {
        version: existing.version,
        updatedAt: now,
        updatedBy: actor,
        changeSummary: `Status changed to ${status}${feedback ? `: ${feedback.slice(0, 100)}` : ''}`,
      },
      ...existing.versionHistory,
    ],
  };

  await saveProfessorNote(updated);
  await recordAgentAuditLog({
    agentId: PROFESSOR_AGENT_ID,
    agentName: 'Notutorr Professor',
    eventType: `professor_note_${status.toLowerCase().replace(/\s+/g, '_')}`,
    description: `Marked "${updated.title}" as ${status} by ${actor}.`,
    metadata: { noteId, status, actor },
  });

  return updated;
}

export async function publishProfessorNoteToLearningSpace(
  noteId: string,
  target: {
    targetType: 'study_material' | 'revision_note';
    subjectId: string;
    moduleId: string;
    chapterId: string;
    publishImmediately?: boolean;
  },
  actor = 'admin',
): Promise<{ note: ProfessorNotePackage; resourceId: string }> {
  const existing = await getProfessorNoteById(noteId);
  if (!existing) throw Object.assign(new Error('Professor note not found'), { statusCode: 404 });
  if (!target.subjectId || !target.moduleId || !target.chapterId) {
    throw Object.assign(new Error('subjectId, moduleId, and chapterId are required to publish to Learning Space.'), {
      statusCode: 400,
    });
  }

  const lsStatus = target.publishImmediately ? 'published' : 'draft';
  const resourceId =
    existing.publishedTarget?.resourceId ||
    `${target.targetType === 'revision_note' ? 'rev-prof' : 'mat-prof'}-${Date.now()}`;

  if (isPostgresEnabled()) {
    const p = getPool();
    if (target.targetType === 'revision_note') {
      const sections = existing.staticFoundation.map((s, idx) => ({
        id: `sec-${idx + 1}`,
        title: s.heading,
        content: [s.summary, ...s.bulletPoints.map((b) => `• ${b}`)].filter(Boolean).join('\n'),
      }));
      await p.query(
        `INSERT INTO ls_revision_notes (
           id, subject_id, module_id, chapter_id, title, summary, sections_json, html_content,
           sort_order, status, last_modified_by, updated_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,0,$9,$10,NOW())
         ON CONFLICT (id) DO UPDATE SET
           title=EXCLUDED.title, summary=EXCLUDED.summary, sections_json=EXCLUDED.sections_json,
           html_content=EXCLUDED.html_content, status=EXCLUDED.status,
           version=ls_revision_notes.version + 1, last_modified_by=EXCLUDED.last_modified_by, updated_at=NOW()`,
        [
          resourceId,
          target.subjectId,
          target.moduleId,
          target.chapterId,
          existing.title,
          existing.executiveOverview,
          JSON.stringify(sections),
          existing.htmlContent,
          lsStatus,
          `Notutorr Professor (${actor})`,
        ],
      );
    } else {
      await p.query(
        `INSERT INTO ls_study_materials (
           id, subject_id, module_id, chapter_id, title, description, keywords,
           html_content, header_text, footer_text, sort_order, status, last_modified_by, updated_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,0,$11,$12,NOW())
         ON CONFLICT (id) DO UPDATE SET
           title=EXCLUDED.title, description=EXCLUDED.description, keywords=EXCLUDED.keywords,
           html_content=EXCLUDED.html_content, status=EXCLUDED.status,
           version=ls_study_materials.version + 1, last_modified_by=EXCLUDED.last_modified_by, updated_at=NOW()`,
        [
          resourceId,
          target.subjectId,
          target.moduleId,
          target.chapterId,
          existing.title,
          existing.subtitle || existing.executiveOverview,
          existing.quickRevisionBox.keywordsToUnderline.join(', '),
          existing.htmlContent,
          `NOTUTORR PROFESSOR · ${existing.gsPaper.toUpperCase()} · ${existing.subject.toUpperCase()}`,
          'Authored by Notutorr Professor (25+ Yrs UPSC Faculty Standard) · Read-Only Aspirant Copy',
          lsStatus,
          `Notutorr Professor (${actor})`,
        ],
      );
    }
  } else {
    learningSpaceLocalStore.upsertResource({
      id: resourceId,
      chapterId: target.chapterId,
      resourceType: target.targetType === 'revision_note' ? 'revision-notes' : 'notes',
      title: existing.title,
      status: lsStatus,
      payload: {
        subjectId: target.subjectId,
        moduleId: target.moduleId,
        title: existing.title,
        summary: existing.executiveOverview,
        description: existing.subtitle,
        keywords: existing.quickRevisionBox.keywordsToUnderline.join(', '),
        htmlContent: existing.htmlContent,
        authoredBy: 'Notutorr Professor',
      },
    });
  }

  const now = new Date().toISOString();
  const updated: ProfessorNotePackage = {
    ...existing,
    status: 'Published',
    publishedTarget: {
      targetType: target.targetType,
      resourceId,
      subjectId: target.subjectId,
      moduleId: target.moduleId,
      chapterId: target.chapterId,
      publishedAt: now,
    },
    updatedAt: now,
    versionHistory: [
      {
        version: existing.version,
        updatedAt: now,
        updatedBy: actor,
        changeSummary: `Published to Learning Space (${target.targetType === 'revision_note' ? 'Revision Notes' : 'Study Material'}, ${lsStatus})`,
      },
      ...existing.versionHistory,
    ],
  };

  await saveProfessorNote(updated);
  await recordAgentAuditLog({
    agentId: PROFESSOR_AGENT_ID,
    agentName: 'Notutorr Professor',
    eventType: 'professor_note_published',
    description: `Published "${updated.title}" to Learning Space (${target.targetType}, ${lsStatus}) by ${actor}.`,
    metadata: { noteId, resourceId, ...target, actor },
  });

  return { note: updated, resourceId };
}
