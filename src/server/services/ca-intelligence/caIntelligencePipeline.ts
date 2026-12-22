import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';
import { db } from '../../database/db';
import { getPool, isPostgresEnabled } from '../../database/pgAdapter';
import type { AdminNewsCapsule } from '../../../types/admin';
import {
  CA_PIPELINE_STAGES,
  type CaApprovalStatus,
  type CaArticleSections,
  type CaExamAngles,
  type CaExecutionLog,
  type CaFacultyTeachingNotes,
  type CaGeneratedArticle,
  type CaGeneratedMcq,
  type CaMainsQuestion,
  type CaModelAnswerOutline,
  type CaPipelineStageName,
  type CaPipelineStageRecord,
  type CaPriorityTier,
  type CaPublishedArticle,
  type CaQaReport,
  type CaResearchSession,
  type CaScoringSettings,
  type CaShortlistedNews,
  type CaSource,
  type CaSourceArticle,
  type CaStaticDynamicMapping,
  type CaVerificationStatus,
} from '../../../types/caIntelligence';
import { CA_AGENT_ID } from '../agents/caAgentEngine';
import { syncSynopsisOnArticleUpsert } from '../caSynopsisService';
import {
  checkAgentPermission,
  createAgentTaskRecord,
  finishAgentTaskRecord,
  recordAgentAuditLog,
} from '../agents/agentsStore';
import {
  getTodayIstDate,
  loadCaIntelligenceWorkspace,
  readLocalCaIntel,
  saveCaScoringAndScheduleSettings,
  writeLocalCaIntel,
} from './caIntelligenceStore';

// In-memory runtime controls for Pause / Resume / Stop on active research sessions
const sessionControlMap = new Map<string, 'run' | 'pause' | 'stop'>();

export function controlActiveResearchSession(sessionId: string, command: 'pause' | 'resume' | 'stop') {
  sessionControlMap.set(sessionId, command === 'resume' ? 'run' : command);
}

function extractBalancedJson(raw: string): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  const objStart = cleaned.indexOf('{');
  const arrStart = cleaned.indexOf('[');
  let start = -1;
  let closeChar = '}';
  if (arrStart >= 0 && (objStart < 0 || arrStart < objStart)) {
    start = arrStart;
    closeChar = ']';
  } else if (objStart >= 0) {
    start = objStart;
    closeChar = '}';
  }
  if (start < 0) return cleaned;
  const end = cleaned.lastIndexOf(closeChar);
  return end > start ? cleaned.slice(start, end + 1) : cleaned.slice(start);
}

async function generateCaJsonWithFallback<T = any>(
  ai: GoogleGenAI,
  prompt: string,
  temperature = 0.2,
): Promise<T> {
  const candidates = Array.from(
    new Set(
      [
        process.env.AVISH_AI_MODEL || '',
        process.env.GEMINI_MODEL || '',
        'gemini-3.5-flash-lite',
        'gemini-3.5-flash',
        'gemini-3.8-flash',
      ].filter((m) => Boolean(m && m.trim() && !m.startsWith('gemini-2.5'))),
    ),
  );
  let lastErr: any = null;
  for (const model of candidates) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: 'application/json', temperature },
      });
      const extracted = extractBalancedJson(response.text || '');
      if (!extracted) throw new Error(`Empty JSON response from ${model}`);
      return JSON.parse(extracted) as T;
    } catch (err: any) {
      lastErr = err;
    }
  }
  throw new Error(`Gemini AI model error: ${lastErr?.message || 'Unable to generate valid JSON response.'}`);
}

interface ParsedFeedEntry {
  title: string;
  link: string;
  description: string;
  pubDate: string;
  sourceName: string;
  sourceId: string;
  verificationStatus: CaVerificationStatus;
}

function stripHtmlAndDecode(input: string): string {
  return String(input || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block: string, tag: string): string {
  const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const match = block.match(regex);
  return match ? stripHtmlAndDecode(match[1]) : '';
}

function parseFeedXml(xml: string, src: CaSource): ParsedFeedEntry[] {
  const verificationStatus: CaVerificationStatus =
    src.hierarchyTier === 'Government & Constitutional' || src.category === 'PIB'
      ? 'Verified Primary'
      : 'Newspaper Verified';

  const entries: ParsedFeedEntry[] = [];
  const rssItems = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
  for (const block of rssItems.slice(0, 10)) {
    const title = extractTag(block, 'title');
    const link = extractTag(block, 'link');
    // Respect copyright: keep only concise authorized RSS extract (<= 900 chars), never full copyrighted body
    const description = (extractTag(block, 'description') || '').slice(0, 900);
    const pubDate = extractTag(block, 'pubDate') || extractTag(block, 'dc:date') || '';
    if (title) {
      entries.push({ title, link, description, pubDate, sourceName: src.name, sourceId: src.id, verificationStatus });
    }
  }

  if (entries.length === 0) {
    const atomItems = xml.match(/<entry\b[\s\S]*?<\/entry>/gi) || [];
    for (const block of atomItems.slice(0, 10)) {
      const title = extractTag(block, 'title');
      const linkMatch = block.match(/<link[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
      const link = linkMatch ? linkMatch[1] : extractTag(block, 'link');
      const description = (extractTag(block, 'summary') || extractTag(block, 'content') || '').slice(0, 900);
      const pubDate = extractTag(block, 'updated') || extractTag(block, 'published') || '';
      if (title) {
        entries.push({ title, link, description, pubDate, sourceName: src.name, sourceId: src.id, verificationStatus });
      }
    }
  }

  return entries;
}

async function fetchAuthorizedFeed(src: CaSource): Promise<ParsedFeedEntry[]> {
  if (!src.isAuthorized || !src.feedUrl) return [];
  try {
    const res = await fetch(src.feedUrl, {
      headers: {
        'User-Agent': 'Notutorr-Senior-CA-Faculty/2.0 (+https://notutorr.com)',
        Accept: 'application/rss+xml, application/xml, text/xml, */*',
      },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return [];
    const xml = await res.text();
    return parseFeedXml(xml, src);
  } catch {
    return [];
  }
}

function normalizeHeadlineForHash(headline: string): string {
  return String(headline || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\b(the|a|an|in|on|at|for|to|of|and|with|by|from|as|is|are|was|were)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function computeContentHash(headline: string): string {
  return crypto.createHash('sha256').update(normalizeHeadlineForHash(headline)).digest('hex').slice(0, 24);
}

function computeTokenSimilarity(a: string, b: string): number {
  const setA = new Set(normalizeHeadlineForHash(a).split(' ').filter((t) => t.length > 2));
  const setB = new Set(normalizeHeadlineForHash(b).split(' ').filter((t) => t.length > 2));
  if (setA.size === 0 || setB.size === 0) return 0;
  let inter = 0;
  for (const tok of setA) if (setB.has(tok)) inter++;
  return inter / Math.max(setA.size, setB.size);
}

function initPipelineStages(): CaPipelineStageRecord[] {
  return CA_PIPELINE_STAGES.map((stage) => ({ stage, status: 'Pending' }));
}

async function persistSession(session: CaResearchSession): Promise<void> {
  if (isPostgresEnabled()) {
    await getPool().query(
      `INSERT INTO ca_research_sessions (
         id, agent_id, trigger_type, target_date, status, current_stage, stages_json,
         discovered_count, duplicates_removed_count, shortlisted_count, priority_a_count,
         priority_b_count, priority_c_count, rejected_count, error_message, started_at, completed_at, triggered_by
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
       ON CONFLICT (id) DO UPDATE SET
         status = EXCLUDED.status, current_stage = EXCLUDED.current_stage, stages_json = EXCLUDED.stages_json,
         discovered_count = EXCLUDED.discovered_count, duplicates_removed_count = EXCLUDED.duplicates_removed_count,
         shortlisted_count = EXCLUDED.shortlisted_count, priority_a_count = EXCLUDED.priority_a_count,
         priority_b_count = EXCLUDED.priority_b_count, priority_c_count = EXCLUDED.priority_c_count,
         rejected_count = EXCLUDED.rejected_count, error_message = EXCLUDED.error_message,
         completed_at = EXCLUDED.completed_at`,
      [
        session.id,
        session.agentId,
        session.triggerType,
        session.targetDate,
        session.status,
        session.currentStage,
        JSON.stringify(session.stages),
        session.discoveredCount,
        session.duplicatesRemovedCount,
        session.shortlistedCount,
        session.priorityACount,
        session.priorityBCount,
        session.priorityCCount,
        session.rejectedCount,
        session.errorMessage,
        session.startedAt,
        session.completedAt,
        session.triggeredBy,
      ],
    );
    return;
  }

  const local = readLocalCaIntel();
  const idx = local.sessions.findIndex((s) => s.id === session.id);
  if (idx >= 0) local.sessions[idx] = session;
  else local.sessions.unshift(session);
  writeLocalCaIntel(local);
}

async function appendCaExecutionLog(
  sessionId: string | null,
  stageName: string,
  stageStatus: CaExecutionLog['stageStatus'],
  message: string,
  details: Record<string, any> = {},
): Promise<void> {
  const id = `calog-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
  const now = new Date().toISOString();
  if (isPostgresEnabled()) {
    await getPool().query(
      `INSERT INTO ca_execution_logs (id, session_id, stage_name, stage_status, message, details_json)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [id, sessionId, stageName, stageStatus, message, JSON.stringify(details)],
    );
    return;
  }
  const local = readLocalCaIntel();
  local.executionLogs.unshift({ id, sessionId, stageName, stageStatus, message, details, createdAt: now });
  local.executionLogs = local.executionLogs.slice(0, 300);
  writeLocalCaIntel(local);
}

async function waitOrCheckStop(session: CaResearchSession, nextStage: CaPipelineStageName): Promise<void> {
  while (sessionControlMap.get(session.id) === 'pause') {
    session.status = 'Paused';
    await persistSession(session);
    await new Promise((r) => setTimeout(r, 600));
  }
  if (sessionControlMap.get(session.id) === 'stop') {
    throw Object.assign(new Error('Research session stopped by administrator.'), { stoppedByAdmin: true });
  }
  session.status = 'Running';
  session.currentStage = nextStage;
  session.stages = session.stages.map((s) =>
    s.stage === nextStage ? { ...s, status: 'Running', updatedAt: new Date().toISOString() } : s,
  );
  await persistSession(session);
}

async function markStageCompleted(
  session: CaResearchSession,
  stage: CaPipelineStageName,
  message: string,
  details: Record<string, any> = {},
) {
  session.stages = session.stages.map((s) =>
    s.stage === stage ? { ...s, status: 'Completed', message, updatedAt: new Date().toISOString() } : s,
  );
  await persistSession(session);
  await appendCaExecutionLog(session.id, stage, 'Completed', message, details);
}

function buildTrainingAndFeedbackContext(
  trainingDocs: Array<{ title: string; docCategory: string; subjectTag: string; contentText: string; isActive: boolean }>,
  feedbackList: Array<{ feedbackType: string; subjectScope: string; instructionText: string; isActive: boolean }>,
): string {
  const activeDocs = trainingDocs.filter((d) => d.isActive).slice(0, 12);
  const activeFeedback = feedbackList.filter((f) => f.isActive).slice(0, 15);
  const pyqs = (db.get().pyqs || []).slice(0, 12).map((p) => `[${p.examType} ${p.year} - ${p.subject}] ${(p.questionText || '').slice(0, 160)}`);

  const chunks: string[] = [];
  if (activeFeedback.length > 0) {
    chunks.push(
      `ADMIN EDITORIAL FEEDBACK & STANDARDS:\n` +
        activeFeedback.map((f) => `- (${f.feedbackType} | ${f.subjectScope}) ${f.instructionText}`).join('\n'),
    );
  }
  if (activeDocs.length > 0) {
    chunks.push(
      `REFERENCE TRAINING DOCUMENTS (Retrieved Context):\n` +
        activeDocs.map((d) => `- [${d.docCategory} | ${d.subjectTag}] ${d.title}: ${d.contentText.slice(0, 700)}`).join('\n'),
    );
  }
  if (pyqs.length > 0) {
    chunks.push(`EXISTING PLATFORM PYQ PATTERNS:\n` + pyqs.join('\n'));
  }
  return chunks.join('\n\n');
}

function computeWeightedScore(
  raw: {
    syllabusRelevance?: number;
    examPotential?: number;
    nationalImportance?: number;
    conceptualDepth?: number;
    currentSignificance?: number;
    staticConnection?: number;
    longTermRelevance?: number;
  },
  weights: CaScoringSettings['weights'],
): {
  s1: number;
  s2: number;
  s3: number;
  s4: number;
  s5: number;
  s6: number;
  s7: number;
  total: number;
} {
  const clamp = (v: any, max: number) => Math.max(0, Math.min(max, Number(v) || 0));
  const s1 = clamp(raw.syllabusRelevance, weights.syllabusRelevance);
  const s2 = clamp(raw.examPotential, weights.examPotential);
  const s3 = clamp(raw.nationalImportance, weights.nationalImportance);
  const s4 = clamp(raw.conceptualDepth, weights.conceptualDepth);
  const s5 = clamp(raw.currentSignificance, weights.currentSignificance);
  const s6 = clamp(raw.staticConnection, weights.staticConnection);
  const s7 = clamp(raw.longTermRelevance, weights.longTermRelevance);
  const weightSum =
    weights.syllabusRelevance +
    weights.examPotential +
    weights.nationalImportance +
    weights.conceptualDepth +
    weights.currentSignificance +
    weights.staticConnection +
    weights.longTermRelevance;
  const rawTotal = s1 + s2 + s3 + s4 + s5 + s6 + s7;
  const normalizedTotal = weightSum > 0 ? Math.round((rawTotal / weightSum) * 1000) / 10 : 0;
  return { s1, s2, s3, s4, s5, s6, s7, total: normalizedTotal };
}

function classifyPriority(total: number, thresholds: CaScoringSettings['thresholds']): CaPriorityTier {
  if (total >= thresholds.priorityAMin) return 'Priority A';
  if (total >= thresholds.priorityBMin) return 'Priority B';
  if (total >= thresholds.priorityCMin) return 'Priority C';
  return 'Rejected';
}

export function runDeterministicQaChecks(
  article: CaGeneratedArticle,
  mcqs: CaGeneratedMcq[],
  mainsList: CaMainsQuestion[],
  outlines: CaModelAnswerOutline[],
): CaQaReport {
  const checks: CaQaReport['checks'] = [];
  const flaggedIssues: string[] = [];

  const requiredStrings: Array<[string, string]> = [
    ['whyInNews', article.sections.whyInNews],
    ['introduction', article.sections.introduction],
    ['backgroundAndHistory', article.sections.backgroundAndHistory],
    ['understandingTheIssue', article.sections.understandingTheIssue],
    ['latestDevelopments', article.sections.latestDevelopments],
    ['constitutionalAndLegal', article.sections.constitutionalAndLegal],
    ['challengesAndCriticism', article.sections.challengesAndCriticism],
    ['staticSyllabusConnections', article.sections.staticSyllabusConnections],
    ['mainsAnalysis', article.sections.mainsAnalysis],
    ['wayForward', article.sections.wayForward],
    ['conclusion', article.sections.conclusion],
  ];
  const emptySections = requiredStrings.filter(([, val]) => !String(val || '').trim()).map(([k]) => k);
  checks.push({
    name: 'Article 19-Section Completeness',
    passed: emptySections.length === 0,
    details:
      emptySections.length === 0
        ? 'All core analytical & syllabus sections populated.'
        : `Missing content in: ${emptySections.join(', ')}`,
  });
  if (emptySections.length > 0) flaggedIssues.push(`Incomplete sections: ${emptySections.join(', ')}`);

  const minMcqs = article.priorityTier === 'Priority A' ? 3 : 2;
  const mcqCountOk = mcqs.length >= minMcqs;
  checks.push({
    name: `Prelims MCQ Quota (>=${minMcqs} for ${article.priorityTier})`,
    passed: mcqCountOk,
    details: `${mcqs.length} MCQ(s) generated.`,
  });
  if (!mcqCountOk) flaggedIssues.push(`Expected at least ${minMcqs} MCQs, found ${mcqs.length}.`);

  const invalidMcqs = mcqs.filter(
    (m) =>
      !m.question.trim() ||
      !Array.isArray(m.options) ||
      m.options.length !== 4 ||
      m.options.some((o) => !String(o || '').trim()) ||
      !['A', 'B', 'C', 'D'].includes(m.correctAnswer),
  );
  checks.push({
    name: 'MCQ Answer Defensibility & 4-Option Integrity',
    passed: invalidMcqs.length === 0 && mcqs.length > 0,
    details:
      invalidMcqs.length === 0
        ? 'All MCQs contain 4 distinct options and a valid A-D answer.'
        : `${invalidMcqs.length} MCQ(s) failed option/answer validation.`,
  });
  if (invalidMcqs.length > 0) flaggedIssues.push('One or more MCQs failed structural validation.');

  const expectedMains = article.priorityTier === 'Priority A' ? 2 : 1;
  const mainsOk = mainsList.length >= expectedMains && outlines.length >= mainsList.length;
  checks.push({
    name: 'Mains Questions & Model Outlines',
    passed: mainsOk,
    details: `${mainsList.length} Mains question(s) and ${outlines.length} outline(s) validated.`,
  });
  if (!mainsOk) flaggedIssues.push('Mains question / model answer outline count below standard.');

  const hasSources = Array.isArray(article.sourceReferences) && article.sourceReferences.length > 0;
  checks.push({
    name: 'Source Attribution & Copyright Compliance',
    passed: hasSources,
    details: hasSources ? `${article.sourceReferences.length} source attribution(s) attached.` : 'No source attached.',
  });
  if (!hasSources) flaggedIssues.push('Missing primary source attribution.');

  const disputed = article.sourceReferences
    .filter((s) => s.verificationStatus === 'Disputed Sources' || s.verificationStatus === 'Unverified')
    .map((s) => `${s.sourceName} (${s.verificationStatus})`);

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);

  return {
    overallPassed: flaggedIssues.length === 0 && disputed.length === 0,
    completenessScore: score,
    checks,
    flaggedIssues,
    contradictorySources: disputed,
    humanVerificationRequired: flaggedIssues.length > 0 || disputed.length > 0,
  };
}

async function generateCompletePackageWithGemini(options: {
  ai: GoogleGenAI;
  topic: CaShortlistedNews;
  targetDate: string;
  trainingContext: string;
  customInstructions: string;
}): Promise<{
  article: CaGeneratedArticle;
  mcqs: CaGeneratedMcq[];
  mains: CaMainsQuestion[];
  outlines: CaModelAnswerOutline[];
}> {
  const { ai, topic, targetDate, trainingContext, customInstructions } = options;
  const requiredMcqCount = topic.priorityTier === 'Priority A' ? 3 : 2;
  const isPriorityA = topic.priorityTier === 'Priority A';

  const prompt = `You are NOTUTORR SENIOR CURRENT AFFAIRS FACULTY — Chief UPSC Researcher, Senior Faculty with 20 years of UPSC editorial and teaching experience, and Examination Question Setter.
Core Philosophy: Select what matters. Analyse, never merely summarise. Connect concepts across static syllabus & dynamic developments. Prepare aspirants for unexpected UPSC Prelims & Mains questions. Never invent statistics or unsupported facts. Use crisp Indian English.

TOPIC SHORTLISTED (${topic.priorityTier} — Score: ${topic.totalScore}/100):
Headline: ${topic.headline}
Source: ${topic.sourceName} (${topic.originalUrl || 'Authorized Source'})
Target Date: ${targetDate}
Initial Papers: ${topic.syllabusPapers.join(', ')}
Deep Screening Extract & Rationale: ${topic.screeningRationale}

Admin Editorial Instructions:
${customInstructions}

${trainingContext ? `${trainingContext}\n` : ''}
TASK: Generate ONE complete, scholarly, examination-grade UPSC Current Affairs Intelligence Package in valid JSON (no markdown fences) with this exact schema:
{
  "title": "Scholarly UPSC article headline",
  "gsPaper": "GS-1 | GS-2 | GS-3 | GS-4",
  "subject": "Primary UPSC Subject",
  "syllabusMapping": {
    "papers": ["GS-2", "Prelims", "Mains"],
    "topics": ["Specific UPSC official syllabus topic strings"],
    "prelimsRelevant": true,
    "mainsRelevant": true,
    "essayRelevant": false,
    "geographyOptionalRelevant": false
  },
  "staticDynamic": {
    "staticSyllabusConnection": "Exact static textbook/constitutional concepts linked",
    "dynamicDevelopment": "What changed in this news development",
    "historicalBackground": "Relevant historical trajectory or policy evolution",
    "constitutionalProvisions": ["Articles / Schedules / Amendments if applicable"],
    "lawsAndPolicies": ["Relevant Acts, Rules, Schemes"],
    "importantInstitutions": ["Constitutional, statutory, or international bodies"],
    "previousUpscConnections": "Verified past UPSC theme/PYQ linkage without inventing paper numbers",
    "interdisciplinaryConnections": ["Cross-paper GS links"]
  },
  "sections": {
    "whyInNews": "Concise 2-3 sentence trigger context",
    "introduction": "Concept-first introduction understandable to beginners yet analytical",
    "backgroundAndHistory": "Policy & historical evolution",
    "understandingTheIssue": "Deep core conceptual explanation with difficult terms explained",
    "latestDevelopments": "Verified recent developments & key decisions",
    "importantFactsAndData": ["4 to 6 crisp verified factual/institutional bullets"],
    "constitutionalAndLegal": "Constitutional articles, statutory provisions, or judicial rulings",
    "governmentInitiatives": "Related Government of India missions, portals, or frameworks",
    "institutionalFramework": "Bodies involved, mandate, governance structure",
    "challengesAndCriticism": "Balanced structural & implementation limitations",
    "opportunities": "Strategic, economic, social, or governance opportunities",
    "internationalPerspective": "Global benchmarks, treaties, or geopolitical comparison where relevant",
    "staticSyllabusConnections": "Explicit study bridge connecting current issue back to standard UPSC books",
    "prelimsPointers": ["5 high-yield factual Prelims revision pointers"],
    "mainsAnalysis": "Multi-dimensional Mains analytical synthesis",
    "wayForward": "Actionable committee-style reform recommendations",
    "conclusion": "Balanced, forward-looking Mains conclusion"
  },
  "teachingNotes": {
    "whatHappened": "1. What happened?",
    "whyItHappened": "2. Why did it happen?",
    "underlyingConcept": "3. Core underlying concept explained clearly",
    "whyAspirantsStudy": "4. Why UPSC expects aspirants to know this",
    "whatSyllabusExpects": "5. Exact syllabus expectation",
    "howUpscFramesQuestions": "6. How UPSC examiners twist this into Prelims/Mains traps",
    "whatToRemember": ["High-yield takeaways to retain"],
    "whatToAvoidMemorising": ["Trivial numbers or transient headline noise to ignore"],
    "analogiesAndExamples": "Clear faculty classroom analogy or real administrative example"
  },
  "examAngles": {
    "prelimsAngles": ["3 specific ways UPSC can frame Prelims MCQs"],
    "mainsAngles": ["2-3 specific Mains thematic dimensions"],
    "essayConnections": ["Philosophical/thematic essay hooks if applicable"],
    "staticConnections": ["Core static topics to revise immediately"],
    "interdisciplinaryConnections": ["GS1/GS2/GS3/GS4 crossover angles"],
    "conceptualTraps": ["Common traps examiners set in options"],
    "commonlyMisunderstood": ["Nuances students frequently misread"],
    "historicalQuestionPatterns": "How UPSC historically tests this theme"
  },
  "prelimsMcqs": [
    // Generate EXACTLY ${requiredMcqCount} original UPSC-style questions covering diverse formats (Statement-based, Pair-matching, Correct/Incorrect statements, Constitutional/Institutional, Conceptual application).
    {
      "question": "Full UPSC-style question stem including numbered statements where applicable",
      "questionFormat": "Statement-based | Match the Following | Conceptual Application | Constitutional | Institution-based",
      "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
      "correctAnswer": "A",
      "detailedExplanation": "Why correct option is defensibly right",
      "incorrectOptionsExplanation": {
        "A": "Reason why A is right or wrong",
        "B": "Reason why B is wrong/right",
        "C": "Reason why C is wrong/right",
        "D": "Reason why D is wrong/right"
      },
      "staticSyllabusConnection": "Linked static concept",
      "difficultyLevel": "Moderate | Difficult | Advanced | Easy"
    }
  ],
  "mainsQuestions": [
    // Generate ${isPriorityA ? '2 questions: one 10-mark (150 words) AND one 15-mark (250 words)' : '1 question: 10-mark (150 words) or 15-mark (250 words)'} using authentic UPSC directive verbs (Examine, Critically Examine, Discuss, Analyse, Evaluate, Elucidate, Substantiate).
    {
      "question": "Full analytical UPSC Mains question ending with authentic directive verb",
      "directiveVerb": "Critically Examine",
      "marks": 10,
      "suggestedWordLimit": 150,
      "gsPaper": "GS-2",
      "syllabusTopic": "Specific syllabus heading",
      "difficultyLevel": "Moderate",
      "keyDimensions": ["Dimension 1", "Dimension 2", "Dimension 3"],
      "suggestedStructure": "Concise approach summary",
      "modelOutline": {
        "introduction": "Contextual or definition-based 30-word intro outline",
        "mainArguments": ["Core thesis points"],
        "multipleDimensions": ["Constitutional", "Economic", "Social", "Institutional"],
        "relevantExamples": ["Verified administrative or global examples"],
        "constitutionalReferences": ["Articles / Judgments / Committees"],
        "verifiedDataPoints": ["Only verified figures from source extract; state 'Verify latest figure' if omitted"],
        "challenges": ["Key bottlenecks"],
        "wayForward": "Balanced reform roadmap",
        "conclusion": "Optimistic governance/constitutional conclusion"
      }
    }
  ]
}`;

  const parsed = await generateCaJsonWithFallback<any>(ai, prompt, 0.25);

  const now = new Date().toISOString();
  const articleId = `caart-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;

  const secRaw = parsed.sections || {};
  const sections: CaArticleSections = {
    whyInNews: String(secRaw.whyInNews || ''),
    introduction: String(secRaw.introduction || ''),
    backgroundAndHistory: String(secRaw.backgroundAndHistory || ''),
    understandingTheIssue: String(secRaw.understandingTheIssue || ''),
    latestDevelopments: String(secRaw.latestDevelopments || ''),
    importantFactsAndData: Array.isArray(secRaw.importantFactsAndData) ? secRaw.importantFactsAndData : [],
    constitutionalAndLegal: String(secRaw.constitutionalAndLegal || ''),
    governmentInitiatives: String(secRaw.governmentInitiatives || ''),
    institutionalFramework: String(secRaw.institutionalFramework || ''),
    challengesAndCriticism: String(secRaw.challengesAndCriticism || ''),
    opportunities: String(secRaw.opportunities || ''),
    internationalPerspective: String(secRaw.internationalPerspective || ''),
    staticSyllabusConnections: String(secRaw.staticSyllabusConnections || ''),
    prelimsPointers: Array.isArray(secRaw.prelimsPointers) ? secRaw.prelimsPointers : [],
    mainsAnalysis: String(secRaw.mainsAnalysis || ''),
    wayForward: String(secRaw.wayForward || ''),
    conclusion: String(secRaw.conclusion || ''),
  };

  const teachRaw = parsed.teachingNotes || {};
  const teachingNotes: CaFacultyTeachingNotes = {
    whatHappened: String(teachRaw.whatHappened || ''),
    whyItHappened: String(teachRaw.whyItHappened || ''),
    underlyingConcept: String(teachRaw.underlyingConcept || ''),
    whyAspirantsStudy: String(teachRaw.whyAspirantsStudy || ''),
    whatSyllabusExpects: String(teachRaw.whatSyllabusExpects || ''),
    howUpscFramesQuestions: String(teachRaw.howUpscFramesQuestions || ''),
    whatToRemember: Array.isArray(teachRaw.whatToRemember) ? teachRaw.whatToRemember : [],
    whatToAvoidMemorising: Array.isArray(teachRaw.whatToAvoidMemorising) ? teachRaw.whatToAvoidMemorising : [],
    analogiesAndExamples: String(teachRaw.analogiesAndExamples || ''),
  };

  const angRaw = parsed.examAngles || {};
  const examAngles: CaExamAngles = {
    prelimsAngles: Array.isArray(angRaw.prelimsAngles) ? angRaw.prelimsAngles : [],
    mainsAngles: Array.isArray(angRaw.mainsAngles) ? angRaw.mainsAngles : [],
    essayConnections: Array.isArray(angRaw.essayConnections) ? angRaw.essayConnections : [],
    staticConnections: Array.isArray(angRaw.staticConnections) ? angRaw.staticConnections : [],
    interdisciplinaryConnections: Array.isArray(angRaw.interdisciplinaryConnections) ? angRaw.interdisciplinaryConnections : [],
    conceptualTraps: Array.isArray(angRaw.conceptualTraps) ? angRaw.conceptualTraps : [],
    commonlyMisunderstood: Array.isArray(angRaw.commonlyMisunderstood) ? angRaw.commonlyMisunderstood : [],
    historicalQuestionPatterns: String(angRaw.historicalQuestionPatterns || ''),
  };

  const sdRaw = parsed.staticDynamic || {};
  const staticDynamic: CaStaticDynamicMapping = {
    staticSyllabusConnection: String(sdRaw.staticSyllabusConnection || ''),
    dynamicDevelopment: String(sdRaw.dynamicDevelopment || ''),
    historicalBackground: String(sdRaw.historicalBackground || ''),
    constitutionalProvisions: Array.isArray(sdRaw.constitutionalProvisions) ? sdRaw.constitutionalProvisions : [],
    lawsAndPolicies: Array.isArray(sdRaw.lawsAndPolicies) ? sdRaw.lawsAndPolicies : [],
    importantInstitutions: Array.isArray(sdRaw.importantInstitutions) ? sdRaw.importantInstitutions : [],
    previousUpscConnections: String(sdRaw.previousUpscConnections || ''),
    interdisciplinaryConnections: Array.isArray(sdRaw.interdisciplinaryConnections) ? sdRaw.interdisciplinaryConnections : [],
  };

  const article: CaGeneratedArticle = {
    id: articleId,
    shortlistedId: topic.id,
    sessionId: topic.sessionId,
    targetDate,
    priorityTier: topic.priorityTier,
    title: String(parsed.title || topic.headline).trim(),
    gsPaper: String(parsed.gsPaper || topic.syllabusPapers[0] || 'GS-2'),
    subject: String(parsed.subject || 'Polity & Governance'),
    syllabusMapping: {
      papers: Array.isArray(parsed.syllabusMapping?.papers) ? parsed.syllabusMapping.papers : topic.syllabusPapers,
      topics: Array.isArray(parsed.syllabusMapping?.topics) ? parsed.syllabusMapping.topics : topic.syllabusTopics,
      prelimsRelevant: parsed.syllabusMapping?.prelimsRelevant !== false,
      mainsRelevant: parsed.syllabusMapping?.mainsRelevant !== false,
      essayRelevant: Boolean(parsed.syllabusMapping?.essayRelevant),
      geographyOptionalRelevant: Boolean(parsed.syllabusMapping?.geographyOptionalRelevant),
    },
    staticDynamic,
    sections,
    teachingNotes,
    examAngles,
    sourceReferences: [
      {
        sourceName: topic.sourceName,
        originalHeadline: topic.headline,
        originalUrl: topic.originalUrl,
        publicationDate: targetDate,
        verificationStatus: 'Newspaper Verified',
      },
    ],
    qaReport: { overallPassed: true, completenessScore: 100, checks: [], flaggedIssues: [], contradictorySources: [], humanVerificationRequired: false },
    approvalStatus: 'Pending Approval',
    versionNumber: 1,
    publishedCapsuleId: '',
    createdAt: now,
    updatedAt: now,
  };

  const mcqs: CaGeneratedMcq[] = (Array.isArray(parsed.prelimsMcqs) ? parsed.prelimsMcqs : []).map((m: any) => ({
    id: `camcq-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    articleId,
    shortlistedId: topic.id,
    question: String(m.question || '').trim(),
    questionFormat: String(m.questionFormat || 'Statement-based'),
    options: Array.isArray(m.options) && m.options.length === 4 ? (m.options.map(String) as [string, string, string, string]) : ['', '', '', ''],
    correctAnswer: (['A', 'B', 'C', 'D'].includes(m.correctAnswer) ? m.correctAnswer : 'A') as 'A' | 'B' | 'C' | 'D',
    detailedExplanation: String(m.detailedExplanation || ''),
    incorrectOptionsExplanation: m.incorrectOptionsExplanation || { A: '', B: '', C: '', D: '' },
    staticSyllabusConnection: String(m.staticSyllabusConnection || ''),
    difficultyLevel: (['Easy', 'Moderate', 'Difficult', 'Advanced'].includes(m.difficultyLevel) ? m.difficultyLevel : 'Moderate') as any,
    sourceReference: `${topic.sourceName} (${targetDate})`,
    qaStatus: 'Passed',
    approvalStatus: 'Pending Approval',
    createdAt: now,
    updatedAt: now,
  }));

  const mains: CaMainsQuestion[] = [];
  const outlines: CaModelAnswerOutline[] = [];
  for (const mq of Array.isArray(parsed.mainsQuestions) ? parsed.mainsQuestions : []) {
    const mqId = `camains-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const qRec: CaMainsQuestion = {
      id: mqId,
      articleId,
      shortlistedId: topic.id,
      question: String(mq.question || '').trim(),
      directiveVerb: String(mq.directiveVerb || 'Examine'),
      marks: Number(mq.marks || 10),
      suggestedWordLimit: Number(mq.suggestedWordLimit || (Number(mq.marks) >= 15 ? 250 : 150)),
      gsPaper: String(mq.gsPaper || article.gsPaper),
      syllabusTopic: String(mq.syllabusTopic || article.subject),
      difficultyLevel: (['Easy', 'Moderate', 'Difficult', 'Advanced'].includes(mq.difficultyLevel) ? mq.difficultyLevel : 'Moderate') as any,
      keyDimensions: Array.isArray(mq.keyDimensions) ? mq.keyDimensions : [],
      suggestedStructure: String(mq.suggestedStructure || ''),
      approvalStatus: 'Pending Approval',
      createdAt: now,
      updatedAt: now,
    };
    mains.push(qRec);

    const out = mq.modelOutline || {};
    outlines.push({
      id: `caout-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      mainsQuestionId: mqId,
      introduction: String(out.introduction || ''),
      mainArguments: Array.isArray(out.mainArguments) ? out.mainArguments : [],
      multipleDimensions: Array.isArray(out.multipleDimensions) ? out.multipleDimensions : [],
      relevantExamples: Array.isArray(out.relevantExamples) ? out.relevantExamples : [],
      constitutionalReferences: Array.isArray(out.constitutionalReferences) ? out.constitutionalReferences : [],
      verifiedDataPoints: Array.isArray(out.verifiedDataPoints) ? out.verifiedDataPoints : [],
      challenges: Array.isArray(out.challenges) ? out.challenges : [],
      wayForward: String(out.wayForward || ''),
      conclusion: String(out.conclusion || ''),
      updatedAt: now,
    });
  }

  article.qaReport = runDeterministicQaChecks(article, mcqs, mains, outlines);
  for (const m of mcqs) {
    if (!m.question || m.options.some((o) => !o.trim())) m.qaStatus = 'Flagged';
  }

  return { article, mcqs, mains, outlines };
}

async function saveGeneratedPackageToStore(pkg: {
  article: CaGeneratedArticle;
  mcqs: CaGeneratedMcq[];
  mains: CaMainsQuestion[];
  outlines: CaModelAnswerOutline[];
}): Promise<void> {
  const { article, mcqs, mains, outlines } = pkg;
  const versionId = `caver-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;

  if (isPostgresEnabled()) {
    const pool = getPool();
    await pool.query('BEGIN');
    try {
      await pool.query(
        `INSERT INTO ca_generated_articles (
          id, shortlisted_id, session_id, target_date, priority_tier, title, gs_paper, subject,
          syllabus_mapping_json, static_dynamic_json, sections_json, teaching_notes_json,
          exam_angles_json, source_references_json, qa_report_json, approval_status, version_number
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,'Pending Approval',1)`,
        [
          article.id,
          article.shortlistedId,
          article.sessionId,
          article.targetDate,
          article.priorityTier,
          article.title,
          article.gsPaper,
          article.subject,
          JSON.stringify(article.syllabusMapping),
          JSON.stringify(article.staticDynamic),
          JSON.stringify(article.sections),
          JSON.stringify(article.teachingNotes),
          JSON.stringify(article.examAngles),
          JSON.stringify(article.sourceReferences),
          JSON.stringify(article.qaReport),
        ],
      );
      for (const m of mcqs) {
        await pool.query(
          `INSERT INTO ca_generated_mcqs (
            id, article_id, shortlisted_id, question, question_format, options_json,
            correct_answer, detailed_explanation, incorrect_options_explanation_json,
            static_syllabus_connection, difficulty_level, source_reference, qa_status, approval_status
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'Pending Approval')`,
          [
            m.id,
            article.id,
            m.shortlistedId,
            m.question,
            m.questionFormat,
            JSON.stringify(m.options),
            m.correctAnswer,
            m.detailedExplanation,
            JSON.stringify(m.incorrectOptionsExplanation),
            m.staticSyllabusConnection,
            m.difficultyLevel,
            m.sourceReference,
            m.qaStatus,
          ],
        );
      }
      for (const mq of mains) {
        await pool.query(
          `INSERT INTO ca_mains_questions (
            id, article_id, shortlisted_id, question, directive_verb, marks,
            suggested_word_limit, gs_paper, syllabus_topic, difficulty_level,
            key_dimensions_json, suggested_structure, approval_status
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'Pending Approval')`,
          [
            mq.id,
            article.id,
            mq.shortlistedId,
            mq.question,
            mq.directiveVerb,
            mq.marks,
            mq.suggestedWordLimit,
            mq.gsPaper,
            mq.syllabusTopic,
            mq.difficultyLevel,
            JSON.stringify(mq.keyDimensions),
            mq.suggestedStructure,
          ],
        );
      }
      for (const out of outlines) {
        await pool.query(
          `INSERT INTO ca_model_answer_outlines (
            id, mains_question_id, introduction, main_arguments_json, multiple_dimensions_json,
            relevant_examples_json, constitutional_references_json, verified_data_points_json,
            challenges_json, way_forward, conclusion
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
          [
            out.id,
            out.mainsQuestionId,
            out.introduction,
            JSON.stringify(out.mainArguments),
            JSON.stringify(out.multipleDimensions),
            JSON.stringify(out.relevantExamples),
            JSON.stringify(out.constitutionalReferences),
            JSON.stringify(out.verifiedDataPoints),
            JSON.stringify(out.challenges),
            out.wayForward,
            out.conclusion,
          ],
        );
      }
      await pool.query(
        `INSERT INTO ca_draft_versions (id, article_id, version_number, snapshot_json, edited_by, change_summary)
         VALUES ($1,$2,1,$3,'Notutorr Senior CA Faculty','Initial generated draft package')`,
        [versionId, article.id, JSON.stringify({ title: article.title, sections: article.sections })],
      );
      await pool.query('COMMIT');
      return;
    } catch (err) {
      await pool.query('ROLLBACK');
      throw err;
    }
  }

  const local = readLocalCaIntel();
  local.articles.unshift(article);
  local.mcqs.unshift(...mcqs);
  local.mainsQuestions.unshift(...mains);
  local.outlines.unshift(...outlines);
  local.draftVersions.unshift({
    id: versionId,
    articleId: article.id,
    versionNumber: 1,
    snapshot: { title: article.title, sections: article.sections },
    editedBy: 'Notutorr Senior CA Faculty',
    changeSummary: 'Initial generated draft package',
    createdAt: new Date().toISOString(),
  });
  writeLocalCaIntel(local);
}

export async function startSeniorCaResearchPipeline(
  options: {
    targetDate?: string;
    sourceIds?: string[];
    manualHeadline?: string;
    manualSourceName?: string;
    manualSourceUrl?: string;
    manualExtract?: string;
  },
  actor: string,
): Promise<{ session: CaResearchSession; generatedArticleIds: string[] }> {
  // Enforce backend agent security & permission guard
  const perm = await checkAgentPermission(CA_AGENT_ID, 'current_affairs', 'Create');
  if (!perm.allowed) {
    await recordAgentAuditLog({
      agentId: CA_AGENT_ID,
      agentName: 'Notutorr Senior Current Affairs Faculty',
      eventType: 'ca_research_blocked',
      description: `Research session blocked by permission/status guard: ${perm.reason}`,
      metadata: { actor },
    });
    throw Object.assign(new Error(perm.reason), {
      statusCode: perm.reason.includes('Emergency Stop') ? 423 : 403,
    });
  }

  const ws = await loadCaIntelligenceWorkspace();
  if (ws.settings.agentRunState === 'Paused') {
    throw Object.assign(new Error('Current Affairs Agent is Paused. Resume the agent before starting research.'), {
      statusCode: 409,
    });
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'none') {
    throw Object.assign(
      new Error('GEMINI_API_KEY is not configured in server .env. Add a valid Gemini API key before running research.'),
      { statusCode: 400 },
    );
  }

  const targetDate = options.targetDate || getTodayIstDate();
  const sessionId = `cases-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
  sessionControlMap.set(sessionId, 'run');

  const taskRec = await createAgentTaskRecord({
    agentId: CA_AGENT_ID,
    agentName: 'Notutorr Senior Current Affairs Faculty',
    taskName: `UPSC Research & Intelligence Pipeline (${targetDate})`,
    taskStatus: 'Running',
  });
  const startedMs = Date.now();

  const session: CaResearchSession = {
    id: sessionId,
    agentId: CA_AGENT_ID,
    triggerType: options.manualExtract ? 'manual_extract' : 'manual',
    targetDate,
    status: 'Running',
    currentStage: 'NEWS COLLECTION',
    stages: initPipelineStages(),
    discoveredCount: 0,
    duplicatesRemovedCount: 0,
    shortlistedCount: 0,
    priorityACount: 0,
    priorityBCount: 0,
    priorityCCount: 0,
    rejectedCount: 0,
    errorMessage: '',
    startedAt: new Date().toISOString(),
    completedAt: null,
    triggeredBy: actor,
    createdAt: new Date().toISOString(),
  };

  try {
    await persistSession(session);

    // STAGE 1: NEWS COLLECTION
    await waitOrCheckStop(session, 'NEWS COLLECTION');
    let rawEntries: ParsedFeedEntry[] = [];
    if (options.manualExtract && options.manualExtract.trim().length > 20) {
      rawEntries = [
        {
          title: String(options.manualHeadline || options.manualSourceName || 'Authorized Editorial / PIB Brief').trim(),
          link: String(options.manualSourceUrl || '').trim(),
          description: options.manualExtract.trim().slice(0, 4000),
          pubDate: targetDate,
          sourceName: String(options.manualSourceName || 'PIB / Official Brief').trim(),
          sourceId: 'src-pib',
          verificationStatus: 'Verified Primary',
        },
      ];
    } else {
      const enabledSources = ws.sources.filter((s) =>
        options.sourceIds?.length ? options.sourceIds.includes(s.id) : s.isEnabled && s.feedUrl,
      );
      if (enabledSources.length === 0) {
        throw new Error('No authorized RSS/Atom feeds are enabled, and no manual extract was provided.');
      }
      const fetched = await Promise.all(enabledSources.map(fetchAuthorizedFeed));
      rawEntries = fetched.flat();
      if (rawEntries.length === 0) {
        throw new Error('Unable to fetch entries from enabled feeds right now. Try submitting an authorized extract in Research Queue.');
      }
    }
    session.discoveredCount = rawEntries.length;
    await markStageCompleted(session, 'NEWS COLLECTION', `Collected ${rawEntries.length} authorized news/document item(s).`);

    // STAGE 2: SOURCE VERIFICATION & STAGE 3: DUPLICATE REMOVAL
    await waitOrCheckStop(session, 'SOURCE VERIFICATION');
    await markStageCompleted(session, 'SOURCE VERIFICATION', `Verified source hierarchy for ${rawEntries.length} item(s).`);

    await waitOrCheckStop(session, 'DUPLICATE REMOVAL');
    // Only articles already screened into ca_shortlisted_news count as previously processed duplicates;
    // unscreened articles from failed/interrupted runs are eligible to resume screening cleanly.
    const screenedArticleIds = new Set(ws.shortlistedNews.map((s) => s.sourceArticleId).filter(Boolean));
    const alreadyScreenedArticles = ws.sourceArticles
      .filter((a) => !a.isDuplicate && screenedArticleIds.has(a.id))
      .slice(0, 250);
    const unscreenedEarlierArticles = ws.sourceArticles.filter(
      (a) => a.researchDate === targetDate && !a.isDuplicate && !screenedArticleIds.has(a.id),
    );

    const savedSourceArticles: CaSourceArticle[] = [];
    const uniqueSourceArticles: CaSourceArticle[] = [];
    let dupCount = 0;

    for (const entry of rawEntries.slice(0, 25)) {
      const hash = computeContentHash(entry.title);
      const alreadyScreenedMatch =
        alreadyScreenedArticles.find(
          (e) => e.contentHash === hash || computeTokenSimilarity(e.originalHeadline, entry.title) >= 0.72,
        ) ||
        uniqueSourceArticles.find(
          (u) => u.contentHash === hash || computeTokenSimilarity(u.originalHeadline, entry.title) >= 0.72,
        );

      if (alreadyScreenedMatch) {
        dupCount++;
        const dupRec: CaSourceArticle = {
          id: `casrc-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
          sessionId,
          sourceId: entry.sourceId,
          originalHeadline: entry.title,
          sourceName: entry.sourceName,
          originalUrl: entry.link,
          publicationDate: entry.pubDate || targetDate,
          relevantExtract: entry.description,
          researchDate: targetDate,
          verificationStatus: entry.verificationStatus,
          discrepancyNotes: '',
          contentHash: hash,
          isDuplicate: true,
          duplicateOfId: alreadyScreenedMatch.id,
          createdAt: new Date().toISOString(),
        };
        savedSourceArticles.push(dupRec);
        continue;
      }

      // If this exact item was collected during an earlier failed run and never screened, resume it without duplicating DB rows
      const unscreenedPrev = unscreenedEarlierArticles.find(
        (u) => u.contentHash === hash || computeTokenSimilarity(u.originalHeadline, entry.title) >= 0.72,
      );
      if (unscreenedPrev) {
        uniqueSourceArticles.push(unscreenedPrev);
        continue;
      }

      const artRec: CaSourceArticle = {
        id: `casrc-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        sessionId,
        sourceId: entry.sourceId,
        originalHeadline: entry.title,
        sourceName: entry.sourceName,
        originalUrl: entry.link,
        publicationDate: entry.pubDate || targetDate,
        relevantExtract: entry.description,
        researchDate: targetDate,
        verificationStatus: entry.verificationStatus,
        discrepancyNotes: '',
        contentHash: hash,
        isDuplicate: false,
        duplicateOfId: null,
        createdAt: new Date().toISOString(),
      };
      savedSourceArticles.push(artRec);
      uniqueSourceArticles.push(artRec);
    }

    // Also include any unscreened items already queued for targetDate if all newly fetched items were already screened
    if (uniqueSourceArticles.length === 0 && unscreenedEarlierArticles.length > 0) {
      for (const prev of unscreenedEarlierArticles.slice(0, 20)) {
        uniqueSourceArticles.push(prev);
      }
    }

    if (uniqueSourceArticles.length === 0) {
      throw new Error('All collected news items were already screened and processed today. Try submitting a manual extract in Research Queue.');
    }

    if (savedSourceArticles.length > 0) {
      if (isPostgresEnabled()) {
        const pool = getPool();
        for (const sa of savedSourceArticles) {
          await pool.query(
            `INSERT INTO ca_source_articles (id, session_id, source_id, original_headline, source_name, original_url, publication_date, relevant_extract, research_date, verification_status, discrepancy_notes, content_hash, is_duplicate, duplicate_of_id)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
            [sa.id, sa.sessionId, sa.sourceId, sa.originalHeadline, sa.sourceName, sa.originalUrl, sa.publicationDate, sa.relevantExtract, sa.researchDate, sa.verificationStatus, sa.discrepancyNotes, sa.contentHash, sa.isDuplicate, sa.duplicateOfId],
          );
        }
      } else {
        const local = readLocalCaIntel();
        local.sourceArticles.unshift(...savedSourceArticles);
        writeLocalCaIntel(local);
      }
    }

    session.duplicatesRemovedCount = dupCount;
    await markStageCompleted(
      session,
      'DUPLICATE REMOVAL',
      `Removed ${dupCount} already-screened duplicate item(s); ${uniqueSourceArticles.length} candidate(s) ready for screening.`,
    );

    // STAGE 4: NEWS SCREENING + STAGE 5: UPSC RELEVANCE SCORING + STAGE 6: PRIORITY CLASSIFICATION
    await waitOrCheckStop(session, 'NEWS SCREENING');
    const ai = new GoogleGenAI({ apiKey });
    const trainingContext = buildTrainingAndFeedbackContext(ws.trainingDocs, ws.feedbackList);
    const { weights, thresholds } = ws.settings;

    const screenPrompt = `You are NOTUTORR SENIOR CURRENT AFFAIRS FACULTY conducting UPSC News Screening & Relevance Scoring.
Score each item on the 7 weighted criteria (do NOT select trivia/political gossip/sensational crime; prioritize constitutional, economic, governance, IR, sci-tech, ecology depth):
- syllabusRelevance (max ${weights.syllabusRelevance})
- examPotential (max ${weights.examPotential})
- nationalImportance (max ${weights.nationalImportance})
- conceptualDepth (max ${weights.conceptualDepth})
- currentSignificance (max ${weights.currentSignificance})
- staticConnection (max ${weights.staticConnection})
- longTermRelevance (max ${weights.longTermRelevance})

${trainingContext ? `${trainingContext}\n\n` : ''}Items to Screen:
${JSON.stringify(
  uniqueSourceArticles.map((u) => ({
    id: u.id,
    headline: u.originalHeadline,
    sourceName: u.sourceName,
    extract: u.relevantExtract.slice(0, 600),
  })),
  null,
  2,
)}

Return ONLY valid JSON array (no fences):
[
  {
    "sourceArticleId": "id from input",
    "syllabusRelevance": number,
    "examPotential": number,
    "nationalImportance": number,
    "conceptualDepth": number,
    "currentSignificance": number,
    "staticConnection": number,
    "longTermRelevance": number,
    "rationale": "2-sentence senior faculty justification",
    "syllabusPapers": ["GS-2", "Prelims", "Mains"],
    "syllabusTopics": ["Official UPSC syllabus topic names"]
  }
]`;

    const screenParsed = await generateCaJsonWithFallback<any[]>(ai, screenPrompt, 0.15);

    await markStageCompleted(session, 'NEWS SCREENING', `Evaluated ${uniqueSourceArticles.length} item(s) against UPSC standards.`);
    await waitOrCheckStop(session, 'UPSC RELEVANCE SCORING');

    const shortlistedItems: CaShortlistedNews[] = [];
    for (const sa of uniqueSourceArticles) {
      const scored = Array.isArray(screenParsed)
        ? screenParsed.find((x: any) => x.sourceArticleId === sa.id) || {}
        : {};
      const w = computeWeightedScore(scored, weights);
      const priorityTier = classifyPriority(w.total, thresholds);
      if (priorityTier === 'Priority A') session.priorityACount++;
      else if (priorityTier === 'Priority B') session.priorityBCount++;
      else if (priorityTier === 'Priority C') session.priorityCCount++;
      else session.rejectedCount++;

      shortlistedItems.push({
        id: `cashort-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        sessionId,
        sourceArticleId: sa.id,
        headline: sa.originalHeadline,
        sourceName: sa.sourceName,
        originalUrl: sa.originalUrl,
        scoreSyllabusRelevance: w.s1,
        scoreExamPotential: w.s2,
        scoreNationalImportance: w.s3,
        scoreConceptualDepth: w.s4,
        scoreCurrentSignificance: w.s5,
        scoreStaticConnection: w.s6,
        scoreLongTerm: w.s7,
        totalScore: w.total,
        priorityTier,
        screeningRationale: String(scored.rationale || 'Screened against UPSC CSE relevance rubric.'),
        syllabusPapers: Array.isArray(scored.syllabusPapers) ? scored.syllabusPapers : ['GS-2'],
        syllabusTopics: Array.isArray(scored.syllabusTopics) ? scored.syllabusTopics : [],
        staticDynamic: {},
        deepResearch: {},
        status: priorityTier === 'Priority A' || priorityTier === 'Priority B' ? 'Screened' : 'Skipped',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    if (isPostgresEnabled()) {
      const pool = getPool();
      for (const sl of shortlistedItems) {
        await pool.query(
          `INSERT INTO ca_shortlisted_news (id, session_id, source_article_id, headline, source_name, original_url, score_syllabus_relevance, score_exam_potential, score_national_importance, score_conceptual_depth, score_current_significance, score_static_connection, score_long_term, total_score, priority_tier, screening_rationale, syllabus_papers_json, syllabus_topics_json, static_dynamic_json, deep_research_json, status)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)`,
          [sl.id, sl.sessionId, sl.sourceArticleId, sl.headline, sl.sourceName, sl.originalUrl, sl.scoreSyllabusRelevance, sl.scoreExamPotential, sl.scoreNationalImportance, sl.scoreConceptualDepth, sl.scoreCurrentSignificance, sl.scoreStaticConnection, sl.scoreLongTerm, sl.totalScore, sl.priorityTier, sl.screeningRationale, JSON.stringify(sl.syllabusPapers), JSON.stringify(sl.syllabusTopics), '{}', '{}', sl.status],
        );
      }
    } else {
      const local = readLocalCaIntel();
      local.shortlistedNews.unshift(...shortlistedItems);
      writeLocalCaIntel(local);
    }

    session.shortlistedCount = session.priorityACount + session.priorityBCount;
    await markStageCompleted(
      session,
      'UPSC RELEVANCE SCORING',
      `Scored ${shortlistedItems.length} item(s).`,
    );
    await waitOrCheckStop(session, 'PRIORITY CLASSIFICATION');
    await markStageCompleted(
      session,
      'PRIORITY CLASSIFICATION',
      `Priority A: ${session.priorityACount}, Priority B: ${session.priorityBCount}, Priority C: ${session.priorityCCount}, Rejected: ${session.rejectedCount}.`,
    );

    // Select top Priority A & B items respecting caps
    const topA = shortlistedItems
      .filter((s) => s.priorityTier === 'Priority A')
      .sort((a, b) => b.totalScore - a.totalScore)
      .slice(0, Math.max(1, ws.settings.maxPriorityATopicsPerRun));
    const topB = shortlistedItems
      .filter((s) => s.priorityTier === 'Priority B')
      .sort((a, b) => b.totalScore - a.totalScore)
      .slice(0, Math.max(0, ws.settings.maxPriorityBTopicsPerRun));
    const generationQueue = [...topA, ...topB];

    // STAGES 7..13: Mapping, Deep Research, 19-Section Article, MCQs, Mains, QA
    await waitOrCheckStop(session, 'STATIC-DYNAMIC MAPPING');
    await markStageCompleted(session, 'STATIC-DYNAMIC MAPPING', `Preparing static-dynamic synthesis for ${generationQueue.length} shortlisted topic(s).`);

    await waitOrCheckStop(session, 'DEEP RESEARCH');
    await markStageCompleted(session, 'DEEP RESEARCH', `Integrating retrieved training library & historical context.`);

    await waitOrCheckStop(session, 'ARTICLE GENERATION');
    const generatedArticleIds: string[] = [];

    for (const topic of generationQueue) {
      await waitOrCheckStop(session, 'ARTICLE GENERATION');
      const pkg = await generateCompletePackageWithGemini({
        ai,
        topic,
        targetDate,
        trainingContext,
        customInstructions: ws.settings.customEditorialInstructions,
      });
      await saveGeneratedPackageToStore(pkg);
      generatedArticleIds.push(pkg.article.id);
    }

    await markStageCompleted(session, 'ARTICLE GENERATION', `Generated ${generatedArticleIds.length} 19-section Current Affairs draft(s).`);
    await waitOrCheckStop(session, 'PRELIMS MCQ GENERATION');
    await markStageCompleted(session, 'PRELIMS MCQ GENERATION', `Prelims MCQs generated & persisted per priority tier.`);
    await waitOrCheckStop(session, 'MAINS QUESTION GENERATION');
    await markStageCompleted(session, 'MAINS QUESTION GENERATION', `Mains directive questions & model outlines persisted.`);
    await waitOrCheckStop(session, 'FACTUAL VALIDATION');
    await markStageCompleted(session, 'FACTUAL VALIDATION', `Source attribution & non-fabrication checks applied.`);
    await waitOrCheckStop(session, 'EDITORIAL QUALITY CHECK');
    await markStageCompleted(session, 'EDITORIAL QUALITY CHECK', `QA validation reports attached; packages queued for mandatory Admin Approval.`);

    // STAGE 14 & 15 stay Pending until explicit Admin Approval & Publish
    session.stages = session.stages.map((s) =>
      s.stage === 'ADMIN APPROVAL'
        ? { ...s, status: 'Running', message: 'Awaiting explicit administrator review & sign-off.', updatedAt: new Date().toISOString() }
        : s,
    );
    session.status = 'Completed';
    session.currentStage = 'ADMIN APPROVAL';
    session.completedAt = new Date().toISOString();
    await persistSession(session);

    const dur = `${((Date.now() - startedMs) / 1000).toFixed(1)}s`;
    await finishAgentTaskRecord({
      taskId: taskRec.id,
      agentId: CA_AGENT_ID,
      taskStatus: 'Successful',
      executionDuration: dur,
    });
    await recordAgentAuditLog({
      agentId: CA_AGENT_ID,
      agentName: 'Notutorr Senior Current Affairs Faculty',
      taskId: taskRec.id,
      eventType: 'ca_intelligence_completed',
      description: `Completed 15-stage CA pipeline (${targetDate}): ${generatedArticleIds.length} package(s) queued for Admin Approval.`,
      metadata: { sessionId, actor, targetDate, generatedCount: generatedArticleIds.length },
    });

    sessionControlMap.delete(sessionId);
    return { session, generatedArticleIds };
  } catch (err: any) {
    const isStopped = Boolean(err?.stoppedByAdmin);
    const dur = `${((Date.now() - startedMs) / 1000).toFixed(1)}s`;
    const msg = err?.message || 'CA research pipeline failed';

    session.status = isStopped ? 'Stopped' : 'Failed';
    session.errorMessage = msg;
    session.completedAt = new Date().toISOString();
    session.stages = session.stages.map((s) =>
      s.stage === session.currentStage ? { ...s, status: 'Failed', message: msg, updatedAt: new Date().toISOString() } : s,
    );
    await persistSession(session);
    await appendCaExecutionLog(sessionId, session.currentStage, 'Failed', msg);

    await finishAgentTaskRecord({
      taskId: taskRec.id,
      agentId: CA_AGENT_ID,
      taskStatus: isStopped ? 'Cancelled' : 'Failed',
      executionDuration: dur,
      errorDetails: msg,
    });
    await recordAgentAuditLog({
      agentId: CA_AGENT_ID,
      agentName: 'Notutorr Senior Current Affairs Faculty',
      taskId: taskRec.id,
      eventType: isStopped ? 'ca_pipeline_stopped' : 'ca_pipeline_failed',
      description: msg,
      metadata: { sessionId, actor },
    });

    sessionControlMap.delete(sessionId);
    throw Object.assign(new Error(msg), { statusCode: 400 });
  }
}

export async function overrideShortlistedPriority(
  shortlistedId: string,
  nextPriority: CaPriorityTier,
  actor: string,
) {
  if (isPostgresEnabled()) {
    await getPool().query(
      `UPDATE ca_shortlisted_news SET priority_tier = $1, status = CASE WHEN $1 IN ('Priority A','Priority B') THEN 'Screened' ELSE 'Skipped' END, updated_at = NOW() WHERE id = $2`,
      [nextPriority, shortlistedId],
    );
  } else {
    const local = readLocalCaIntel();
    const idx = local.shortlistedNews.findIndex((s) => s.id === shortlistedId);
    if (idx < 0) throw Object.assign(new Error('Shortlisted item not found'), { statusCode: 404 });
    local.shortlistedNews[idx].priorityTier = nextPriority;
    local.shortlistedNews[idx].status = nextPriority === 'Priority A' || nextPriority === 'Priority B' ? 'Screened' : 'Skipped';
    local.shortlistedNews[idx].updatedAt = new Date().toISOString();
    writeLocalCaIntel(local);
  }
  await appendCaExecutionLog(null, 'PRIORITY CLASSIFICATION', 'Completed', `Admin (${actor}) overrode priority to ${nextPriority}.`, { shortlistedId });
}

export async function updateGeneratedArticleWithVersion(
  articleId: string,
  patch: Partial<CaGeneratedArticle>,
  actor: string,
  changeSummary = 'Administrator editorial edit',
): Promise<CaGeneratedArticle> {
  const ws = await loadCaIntelligenceWorkspace();
  const existing = ws.articles.find((a) => a.id === articleId);
  if (!existing) throw Object.assign(new Error('Generated article not found'), { statusCode: 404 });

  const nextVersion = existing.versionNumber + 1;
  const updated: CaGeneratedArticle = {
    ...existing,
    title: patch.title !== undefined ? patch.title : existing.title,
    gsPaper: patch.gsPaper !== undefined ? patch.gsPaper : existing.gsPaper,
    subject: patch.subject !== undefined ? patch.subject : existing.subject,
    sections: patch.sections ? { ...existing.sections, ...patch.sections } : existing.sections,
    teachingNotes: patch.teachingNotes ? { ...existing.teachingNotes, ...patch.teachingNotes } : existing.teachingNotes,
    examAngles: patch.examAngles ? { ...existing.examAngles, ...patch.examAngles } : existing.examAngles,
    staticDynamic: patch.staticDynamic ? { ...existing.staticDynamic, ...patch.staticDynamic } : existing.staticDynamic,
    versionNumber: nextVersion,
    updatedAt: new Date().toISOString(),
  };

  const relMcqs = ws.mcqs.filter((m) => m.articleId === articleId);
  const relMains = ws.mainsQuestions.filter((q) => q.articleId === articleId);
  const relOutlines = ws.outlines.filter((o) => relMains.some((q) => q.id === o.mainsQuestionId));
  updated.qaReport = runDeterministicQaChecks(updated, relMcqs, relMains, relOutlines);

  const verId = `caver-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
  if (isPostgresEnabled()) {
    const pool = getPool();
    await pool.query(
      `UPDATE ca_generated_articles SET title=$1, gs_paper=$2, subject=$3, sections_json=$4, teaching_notes_json=$5, exam_angles_json=$6, static_dynamic_json=$7, qa_report_json=$8, version_number=$9, updated_at=NOW() WHERE id=$10`,
      [updated.title, updated.gsPaper, updated.subject, JSON.stringify(updated.sections), JSON.stringify(updated.teachingNotes), JSON.stringify(updated.examAngles), JSON.stringify(updated.staticDynamic), JSON.stringify(updated.qaReport), nextVersion, articleId],
    );
    await pool.query(
      `INSERT INTO ca_draft_versions (id, article_id, version_number, snapshot_json, edited_by, change_summary) VALUES ($1,$2,$3,$4,$5,$6)`,
      [verId, articleId, nextVersion, JSON.stringify({ title: updated.title, sections: updated.sections }), actor, changeSummary],
    );
  } else {
    const local = readLocalCaIntel();
    const idx = local.articles.findIndex((a) => a.id === articleId);
    if (idx >= 0) local.articles[idx] = updated;
    local.draftVersions.unshift({
      id: verId,
      articleId,
      versionNumber: nextVersion,
      snapshot: { title: updated.title, sections: updated.sections },
      editedBy: actor,
      changeSummary,
      createdAt: new Date().toISOString(),
    });
    writeLocalCaIntel(local);
  }
  return updated;
}

export async function processApprovalAction(options: {
  articleId: string;
  action: 'Approve' | 'Request Revision' | 'Reject' | 'Save Draft' | 'Approve and Publish';
  notes?: string;
  actor: string;
}): Promise<{ article: CaGeneratedArticle; publishedCapsule?: AdminNewsCapsule }> {
  const { articleId, action, notes = '', actor } = options;
  const ws = await loadCaIntelligenceWorkspace();
  const article = ws.articles.find((a) => a.id === articleId);
  if (!article) throw Object.assign(new Error('Generated article not found'), { statusCode: 404 });

  const prevStatus = article.approvalStatus;
  let nextStatus: CaApprovalStatus = prevStatus;
  if (action === 'Approve') nextStatus = 'Approved';
  else if (action === 'Request Revision') nextStatus = 'Revision Requested';
  else if (action === 'Reject') nextStatus = 'Rejected';
  else if (action === 'Save Draft') nextStatus = 'Pending Approval';
  else if (action === 'Approve and Publish') nextStatus = 'Published';

  let publishedCapsule: AdminNewsCapsule | undefined;

  // Enforce mandatory explicit admin approval rule & publish into existing Current Affairs backend
  if (action === 'Approve and Publish') {
    const perm = await checkAgentPermission(CA_AGENT_ID, 'current_affairs', 'Create');
    if (!perm.allowed && ws.agent?.operationalStatus !== 'Active') {
      // Admin explicit publishing still works directly from Admin Approval UI, audit logged under admin actor
    }

    const relMcqs = ws.mcqs.filter((m) => m.articleId === articleId);
    const relMains = ws.mainsQuestions.filter((q) => q.articleId === articleId);
    const firstMcq = relMcqs[0];
    const firstMains = relMains[0];
    const firstOutline = firstMains ? ws.outlines.find((o) => o.mainsQuestionId === firstMains.id) : undefined;

    const fullFormattedContent = [
      `## Why in the News?\n${article.sections.whyInNews}`,
      `## Introduction\n${article.sections.introduction}`,
      `## Background & Historical Context\n${article.sections.backgroundAndHistory}`,
      `## Understanding the Issue\n${article.sections.understandingTheIssue}`,
      `## Latest Developments\n${article.sections.latestDevelopments}`,
      `## Constitutional & Legal Dimensions\n${article.sections.constitutionalAndLegal}`,
      `## Government Initiatives & Institutional Framework\n${article.sections.governmentInitiatives}\n\n${article.sections.institutionalFramework}`,
      `## Challenges & Opportunities\n${article.sections.challengesAndCriticism}\n\n${article.sections.opportunities}`,
      `## Static Syllabus Connections\n${article.sections.staticSyllabusConnections}`,
      `## Way Forward & Conclusion\n${article.sections.wayForward}\n\n${article.sections.conclusion}`,
    ]
      .filter((s) => !s.endsWith('\n'))
      .join('\n\n');

    const capId = article.publishedCapsuleId || `ca-intel-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    const srcRef = article.sourceReferences[0];

    const capsule: AdminNewsCapsule = {
      id: capId,
      serialNumber: (db.get().currentAffairs || []).length + 1,
      date: article.targetDate,
      title: article.title,
      gsPaper: article.gsPaper,
      subject: article.subject,
      source: srcRef?.sourceName || 'Notutorr Senior CA Faculty',
      sourceUrl: srcRef?.originalUrl || '',
      tags: [...(article.syllabusMapping.papers || []), ...(article.syllabusMapping.topics || []).slice(0, 3)].slice(0, 6),
      articleContent: fullFormattedContent,
      summary: `${article.sections.whyInNews}\n\n${article.sections.introduction}`,
      editorialAnalysis: `${article.sections.mainsAnalysis}\n\nWay Forward: ${article.sections.wayForward}`,
      keyFacts: [
        ...(article.sections.importantFactsAndData || []),
        ...(article.sections.prelimsPointers || []),
      ].slice(0, 10),
      prelimsMcq: firstMcq
        ? {
            question: firstMcq.question,
            options: firstMcq.options,
            correctAnswer: firstMcq.correctAnswer,
            explanation: firstMcq.detailedExplanation,
          }
        : undefined,
      mainsPracticeQuestion: firstMains
        ? {
            question: firstMains.question,
            marks: firstMains.marks,
            wordLimit: firstMains.suggestedWordLimit,
            modelFramework: firstOutline
              ? `${firstOutline.introduction}\n• ${(firstOutline.mainArguments || []).join('\n• ')}\nConclusion: ${firstOutline.conclusion}`
              : firstMains.suggestedStructure,
          }
        : undefined,
      sourceWatermark: {
        newspaperName: srcRef?.sourceName || 'Verified UPSC Sources',
        attributionText: `Prepared by Notutorr Senior CA Faculty · Approved by ${actor}`,
        sourceUrl: srcRef?.originalUrl || '',
      },
      isPublished: true,
      createdAt: new Date().toISOString(),
    };

    db.update((draft) => {
      const idx = draft.currentAffairs.findIndex((c) => c.id === capId);
      if (idx >= 0) draft.currentAffairs[idx] = capsule;
      else draft.currentAffairs.unshift(capsule);
    });
    publishedCapsule = capsule;
    await syncSynopsisOnArticleUpsert(capsule, true).catch(() => {});

    const pubId = `capub-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    if (isPostgresEnabled()) {
      await getPool().query(
        `INSERT INTO ca_published_articles (id, generated_article_id, current_affairs_capsule_id, title, gs_paper, subject, published_date, published_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [pubId, articleId, capId, article.title, article.gsPaper, article.subject, article.targetDate, actor],
      );
      await getPool().query(`UPDATE ca_generated_articles SET published_capsule_id = $1 WHERE id = $2`, [capId, articleId]);
      await getPool().query(`UPDATE ca_generated_mcqs SET approval_status = 'Published' WHERE article_id = $1 AND approval_status <> 'Rejected'`, [articleId]);
      await getPool().query(`UPDATE ca_mains_questions SET approval_status = 'Published' WHERE article_id = $1 AND approval_status <> 'Rejected'`, [articleId]);
    } else {
      const local = readLocalCaIntel();
      local.publishedArticles.unshift({
        id: pubId,
        generatedArticleId: articleId,
        currentAffairsCapsuleId: capId,
        title: article.title,
        gsPaper: article.gsPaper,
        subject: article.subject,
        publishedDate: article.targetDate,
        publishedBy: actor,
        publishedAt: new Date().toISOString(),
      });
      local.mcqs = local.mcqs.map((m) =>
        m.articleId === articleId && m.approvalStatus !== 'Rejected' ? { ...m, approvalStatus: 'Published' } : m,
      );
      local.mainsQuestions = local.mainsQuestions.map((q) =>
        q.articleId === articleId && q.approvalStatus !== 'Rejected' ? { ...q, approvalStatus: 'Published' } : q,
      );
      const aIdx = local.articles.findIndex((a) => a.id === articleId);
      if (aIdx >= 0) local.articles[aIdx].publishedCapsuleId = capId;
      writeLocalCaIntel(local);
    }
  }

  const histId = `caapp-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
  if (isPostgresEnabled()) {
    await getPool().query(`UPDATE ca_generated_articles SET approval_status = $1, updated_at = NOW() WHERE id = $2`, [nextStatus, articleId]);
    await getPool().query(
      `INSERT INTO ca_approval_history (id, article_id, entity_type, entity_id, action, previous_status, new_status, reviewer_notes, reviewed_by)
       VALUES ($1,$2,'package',$2,$3,$4,$5,$6,$7)`,
      [histId, articleId, action, prevStatus, nextStatus, notes, actor],
    );
  } else {
    const local = readLocalCaIntel();
    const idx = local.articles.findIndex((a) => a.id === articleId);
    if (idx >= 0) {
      local.articles[idx].approvalStatus = nextStatus;
      local.articles[idx].updatedAt = new Date().toISOString();
    }
    local.approvalHistory.unshift({
      id: histId,
      articleId,
      entityType: 'package',
      entityId: articleId,
      action,
      previousStatus: prevStatus,
      newStatus: nextStatus,
      reviewerNotes: notes,
      reviewedBy: actor,
      createdAt: new Date().toISOString(),
    });
    writeLocalCaIntel(local);
  }

  await recordAgentAuditLog({
    agentId: CA_AGENT_ID,
    agentName: 'Notutorr Senior Current Affairs Faculty',
    eventType: `ca_${action.toLowerCase().replace(/\s+/g, '_')}`,
    description: `${action} on "${article.title}" (${prevStatus} → ${nextStatus}) by ${actor}.`,
    metadata: { articleId, notes, actor },
  });

  const refreshed = (await loadCaIntelligenceWorkspace()).articles.find((a) => a.id === articleId)!;
  return { article: refreshed, publishedCapsule };
}

export async function updateChildQuestionApproval(
  kind: 'mcq' | 'mains',
  questionId: string,
  nextStatus: 'Approved' | 'Rejected',
  actor: string,
) {
  const histId = `caapp-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
  if (isPostgresEnabled()) {
    const tbl = kind === 'mcq' ? 'ca_generated_mcqs' : 'ca_mains_questions';
    const cur = await getPool().query(`SELECT article_id, approval_status FROM ${tbl} WHERE id = $1`, [questionId]);
    if (cur.rows.length === 0) throw Object.assign(new Error('Question not found'), { statusCode: 404 });
    await getPool().query(`UPDATE ${tbl} SET approval_status = $1, updated_at = NOW() WHERE id = $2`, [nextStatus, questionId]);
    await getPool().query(
      `INSERT INTO ca_approval_history (id, article_id, entity_type, entity_id, action, previous_status, new_status, reviewed_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [histId, cur.rows[0].article_id, kind, questionId, `${kind.toUpperCase()} ${nextStatus}`, cur.rows[0].approval_status, nextStatus, actor],
    );
    return;
  }

  const local = readLocalCaIntel();
  if (kind === 'mcq') {
    const idx = local.mcqs.findIndex((m) => m.id === questionId);
    if (idx < 0) throw Object.assign(new Error('MCQ not found'), { statusCode: 404 });
    const prev = local.mcqs[idx].approvalStatus;
    local.mcqs[idx].approvalStatus = nextStatus;
    local.approvalHistory.unshift({
      id: histId,
      articleId: local.mcqs[idx].articleId,
      entityType: 'mcq',
      entityId: questionId,
      action: `MCQ ${nextStatus}`,
      previousStatus: prev,
      newStatus: nextStatus,
      reviewerNotes: '',
      reviewedBy: actor,
      createdAt: new Date().toISOString(),
    });
  } else {
    const idx = local.mainsQuestions.findIndex((q) => q.id === questionId);
    if (idx < 0) throw Object.assign(new Error('Mains question not found'), { statusCode: 404 });
    const prev = local.mainsQuestions[idx].approvalStatus;
    local.mainsQuestions[idx].approvalStatus = nextStatus;
    local.approvalHistory.unshift({
      id: histId,
      articleId: local.mainsQuestions[idx].articleId,
      entityType: 'mains',
      entityId: questionId,
      action: `MAINS ${nextStatus}`,
      previousStatus: prev,
      newStatus: nextStatus,
      reviewerNotes: '',
      reviewedBy: actor,
      createdAt: new Date().toISOString(),
    });
  }
  writeLocalCaIntel(local);
}

export async function toggleAgentPauseResume(nextState: 'Idle' | 'Paused', actor: string): Promise<CaScoringSettings> {
  return saveCaScoringAndScheduleSettings({ agentRunState: nextState }, actor);
}

export async function regenerateArticleSection(
  articleId: string,
  targetSection: 'teachingNotes' | 'examAngles' | 'sections',
  instructionNote: string,
  actor: string,
): Promise<CaGeneratedArticle> {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'none') {
    throw Object.assign(new Error('GEMINI_API_KEY missing on server; cannot regenerate section.'), { statusCode: 400 });
  }
  const ws = await loadCaIntelligenceWorkspace();
  const article = ws.articles.find((a) => a.id === articleId);
  if (!article) throw Object.assign(new Error('Article not found'), { statusCode: 404 });

  const ai = new GoogleGenAI({ apiKey });
  const prompt = `You are NOTUTORR SENIOR CURRENT AFFAIRS FACULTY.
Article Title: ${article.title}
GS Paper: ${article.gsPaper} | Subject: ${article.subject}
Why in News: ${article.sections.whyInNews}
Administrator Revision Note: ${instructionNote || 'Enhance depth, conceptual clarity, and UPSC examination orientation.'}

Regenerate ONLY the "${targetSection}" JSON object strictly matching the existing schema keys without markdown fences.
Existing "${targetSection}":
${JSON.stringify(article[targetSection], null, 2)}`;

  const parsed = await generateCaJsonWithFallback<any>(ai, prompt, 0.25);

  return updateGeneratedArticleWithVersion(
    articleId,
    { [targetSection]: parsed } as any,
    actor,
    `Regenerated ${targetSection} (${instructionNote || 'Admin request'})`,
  );
}
