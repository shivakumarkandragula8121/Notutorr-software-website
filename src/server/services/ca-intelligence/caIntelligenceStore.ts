import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { getPool, isPostgresEnabled } from '../../database/pgAdapter';
import type {
  CaAgentFeedback,
  CaApprovalHistory,
  CaDraftVersion,
  CaExecutionLog,
  CaGeneratedArticle,
  CaGeneratedMcq,
  CaMainsQuestion,
  CaModelAnswerOutline,
  CaPublishedArticle,
  CaResearchSession,
  CaScoringSettings,
  CaShortlistedNews,
  CaSource,
  CaSourceArticle,
  CaTrainingDocument,
  CaIntelligenceWorkspacePayload,
} from '../../../types/caIntelligence';
import { CA_AGENT_ID } from '../agents/caAgentEngine';
import { checkAgentPermission, loadAgentsOverview, updateAgentAndConfig } from '../agents/agentsStore';

const DATA_DIR =
  process.env.NOTUTORR_DATA_DIR ||
  (process.cwd().includes('hbuilds') ? path.join(os.tmpdir(), 'notutorr-data') : path.resolve(process.cwd(), 'data'));
const CA_INTEL_LOCAL_FILE = path.join(DATA_DIR, 'ca_intelligence_local.json');

export function getDefaultCaScoringSettings(): CaScoringSettings {
  return {
    weights: {
      syllabusRelevance: 25,
      examPotential: 20,
      nationalImportance: 15,
      conceptualDepth: 15,
      currentSignificance: 10,
      staticConnection: 10,
      longTermRelevance: 5,
    },
    thresholds: {
      priorityAMin: 75,
      priorityBMin: 55,
      priorityCMin: 35,
    },
    maxPriorityATopicsPerRun: 3,
    maxPriorityBTopicsPerRun: 3,
    customEditorialInstructions:
      'Think like a Senior UPSC Current Affairs Faculty. Prioritize Constitutional/Governance issues, Supreme Court rulings, RBI & Fiscal policy, International treaties/groupings, Climate & Environment conventions, Science & Space, and verified PIB schemes. Avoid political party gossip, sensational crime, or celebrity news.',
    scheduleEnabled: false,
    scheduleTimeIst: '06:30',
    agentRunState: 'Idle',
  };
}

export function buildDefaultCaSources(): CaSource[] {
  const now = new Date().toISOString();
  const base: Array<Omit<CaSource, 'createdAt' | 'updatedAt' | 'lastFetchedAt' | 'fetchFrequencyHours'>> = [
    { id: 'src-pib', name: 'Press Information Bureau (PIB)', category: 'PIB', hierarchyTier: 'Primary Daily', feedUrl: 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3', websiteUrl: 'https://pib.gov.in', isEnabled: true, isAuthorized: true },
    { id: 'src-hindu', name: 'The Hindu (National)', category: 'Newspaper', hierarchyTier: 'Primary Daily', feedUrl: 'https://www.thehindu.com/news/national/feeder/default.rss', websiteUrl: 'https://www.thehindu.com', isEnabled: true, isAuthorized: true },
    { id: 'src-ie-explained', name: 'The Indian Express (Explained)', category: 'Newspaper', hierarchyTier: 'Primary Daily', feedUrl: 'https://indianexpress.com/section/explained/feed/', websiteUrl: 'https://indianexpress.com', isEnabled: true, isAuthorized: true },
    { id: 'src-prs', name: 'PRS Legislative Research', category: 'Parliament & Policy', hierarchyTier: 'Government & Constitutional', feedUrl: 'https://prsindia.org/rss.xml', websiteUrl: 'https://prsindia.org', isEnabled: true, isAuthorized: true },
    { id: 'src-rbi', name: 'Reserve Bank of India (RBI Press)', category: 'Regulator', hierarchyTier: 'Government & Constitutional', feedUrl: 'https://rbi.org.in/pressreleases_rss.xml', websiteUrl: 'https://rbi.org.in', isEnabled: true, isAuthorized: true },
    { id: 'src-mea', name: 'Ministry of External Affairs (MEA)', category: 'Government Ministry', hierarchyTier: 'Government & Constitutional', feedUrl: '', websiteUrl: 'https://www.mea.gov.in', isEnabled: false, isAuthorized: true },
    { id: 'src-finmin', name: 'Ministry of Finance', category: 'Government Ministry', hierarchyTier: 'Government & Constitutional', feedUrl: '', websiteUrl: 'https://finmin.nic.in', isEnabled: false, isAuthorized: true },
    { id: 'src-moefcc', name: 'Ministry of Environment, Forest & Climate Change', category: 'Government Ministry', hierarchyTier: 'Government & Constitutional', feedUrl: '', websiteUrl: 'https://moef.gov.in', isEnabled: false, isAuthorized: true },
    { id: 'src-dst', name: 'Ministry of Science & Technology', category: 'Government Ministry', hierarchyTier: 'Government & Constitutional', feedUrl: '', websiteUrl: 'https://dst.gov.in', isEnabled: false, isAuthorized: true },
    { id: 'src-niti', name: 'NITI Aayog', category: 'Policy Think Tank', hierarchyTier: 'Government & Constitutional', feedUrl: '', websiteUrl: 'https://www.niti.gov.in', isEnabled: false, isAuthorized: true },
    { id: 'src-sci', name: 'Supreme Court of India', category: 'Judiciary', hierarchyTier: 'Government & Constitutional', feedUrl: '', websiteUrl: 'https://www.sci.gov.in', isEnabled: false, isAuthorized: true },
    { id: 'src-eci', name: 'Election Commission of India', category: 'Constitutional Body', hierarchyTier: 'Government & Constitutional', feedUrl: '', websiteUrl: 'https://www.eci.gov.in', isEnabled: false, isAuthorized: true },
    { id: 'src-isro', name: 'ISRO', category: 'Science & Space', hierarchyTier: 'Government & Constitutional', feedUrl: '', websiteUrl: 'https://www.isro.gov.in', isEnabled: false, isAuthorized: true },
    { id: 'src-cag', name: 'Comptroller and Auditor General (CAG)', category: 'Constitutional Body', hierarchyTier: 'Government & Constitutional', feedUrl: '', websiteUrl: 'https://cag.gov.in', isEnabled: false, isAuthorized: true },
    { id: 'src-dte', name: 'Down To Earth (Environment & S&T)', category: 'Research', hierarchyTier: 'Research & International', feedUrl: 'https://www.downtoearth.org.in/rss/news', websiteUrl: 'https://www.downtoearth.org.in', isEnabled: false, isAuthorized: true },
    { id: 'src-un', name: 'UN News & Agencies (UNEP / UNESCO / IPCC / IMF / World Bank)', category: 'International Organization', hierarchyTier: 'Research & International', feedUrl: 'https://news.un.org/feed/subscribe/en/news/all/rss.xml', websiteUrl: 'https://news.un.org', isEnabled: false, isAuthorized: true },
  ];
  return base.map((b) => ({
    ...b,
    fetchFrequencyHours: 24,
    lastFetchedAt: null,
    createdAt: now,
    updatedAt: now,
  }));
}

export interface CaIntelLocalState {
  sources: CaSource[];
  sessions: CaResearchSession[];
  sourceArticles: CaSourceArticle[];
  shortlistedNews: CaShortlistedNews[];
  articles: CaGeneratedArticle[];
  mcqs: CaGeneratedMcq[];
  mainsQuestions: CaMainsQuestion[];
  outlines: CaModelAnswerOutline[];
  draftVersions: CaDraftVersion[];
  approvalHistory: CaApprovalHistory[];
  publishedArticles: CaPublishedArticle[];
  feedbackList: CaAgentFeedback[];
  trainingDocs: CaTrainingDocument[];
  executionLogs: CaExecutionLog[];
}

export function readLocalCaIntel(): CaIntelLocalState {
  try {
    if (fs.existsSync(CA_INTEL_LOCAL_FILE)) {
      const raw = JSON.parse(fs.readFileSync(CA_INTEL_LOCAL_FILE, 'utf-8'));
      return {
        sources: Array.isArray(raw?.sources) && raw.sources.length ? raw.sources : buildDefaultCaSources(),
        sessions: Array.isArray(raw?.sessions) ? raw.sessions : [],
        sourceArticles: Array.isArray(raw?.sourceArticles) ? raw.sourceArticles : [],
        shortlistedNews: Array.isArray(raw?.shortlistedNews) ? raw.shortlistedNews : [],
        articles: Array.isArray(raw?.articles) ? raw.articles : [],
        mcqs: Array.isArray(raw?.mcqs) ? raw.mcqs : [],
        mainsQuestions: Array.isArray(raw?.mainsQuestions) ? raw.mainsQuestions : [],
        outlines: Array.isArray(raw?.outlines) ? raw.outlines : [],
        draftVersions: Array.isArray(raw?.draftVersions) ? raw.draftVersions : [],
        approvalHistory: Array.isArray(raw?.approvalHistory) ? raw.approvalHistory : [],
        publishedArticles: Array.isArray(raw?.publishedArticles) ? raw.publishedArticles : [],
        feedbackList: Array.isArray(raw?.feedbackList) ? raw.feedbackList : [],
        trainingDocs: Array.isArray(raw?.trainingDocs) ? raw.trainingDocs : [],
        executionLogs: Array.isArray(raw?.executionLogs) ? raw.executionLogs : [],
      };
    }
  } catch {
    // rebuild clean state if corrupt
  }
  const init: CaIntelLocalState = {
    sources: buildDefaultCaSources(),
    sessions: [],
    sourceArticles: [],
    shortlistedNews: [],
    articles: [],
    mcqs: [],
    mainsQuestions: [],
    outlines: [],
    draftVersions: [],
    approvalHistory: [],
    publishedArticles: [],
    feedbackList: [],
    trainingDocs: [],
    executionLogs: [],
  };
  writeLocalCaIntel(init);
  return init;
}

export function writeLocalCaIntel(state: CaIntelLocalState): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${CA_INTEL_LOCAL_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf-8');
  fs.renameSync(tmp, CA_INTEL_LOCAL_FILE);
}

export function getTodayIstDate(): string {
  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 10);
}

function mapPgSource(r: any): CaSource {
  return {
    id: r.id,
    name: r.name,
    category: r.category,
    hierarchyTier: r.hierarchy_tier,
    feedUrl: r.feed_url || '',
    websiteUrl: r.website_url || '',
    isEnabled: Boolean(r.is_enabled),
    isAuthorized: Boolean(r.is_authorized),
    fetchFrequencyHours: Number(r.fetch_frequency_hours || 24),
    lastFetchedAt: r.last_fetched_at ? new Date(r.last_fetched_at).toISOString() : null,
    createdAt: new Date(r.created_at).toISOString(),
    updatedAt: new Date(r.updated_at).toISOString(),
  };
}

function mapPgSession(r: any): CaResearchSession {
  return {
    id: r.id,
    agentId: r.agent_id || null,
    triggerType: r.trigger_type || 'manual',
    targetDate: r.target_date,
    status: r.status,
    currentStage: r.current_stage,
    stages: Array.isArray(r.stages_json) ? r.stages_json : [],
    discoveredCount: Number(r.discovered_count || 0),
    duplicatesRemovedCount: Number(r.duplicates_removed_count || 0),
    shortlistedCount: Number(r.shortlisted_count || 0),
    priorityACount: Number(r.priority_a_count || 0),
    priorityBCount: Number(r.priority_b_count || 0),
    priorityCCount: Number(r.priority_c_count || 0),
    rejectedCount: Number(r.rejected_count || 0),
    errorMessage: r.error_message || '',
    startedAt: new Date(r.started_at).toISOString(),
    completedAt: r.completed_at ? new Date(r.completed_at).toISOString() : null,
    triggeredBy: r.triggered_by || 'admin',
    createdAt: new Date(r.created_at).toISOString(),
  };
}

function mapPgSourceArticle(r: any): CaSourceArticle {
  return {
    id: r.id,
    sessionId: r.session_id,
    sourceId: r.source_id || null,
    originalHeadline: r.original_headline,
    sourceName: r.source_name,
    originalUrl: r.original_url || '',
    publicationDate: r.publication_date || '',
    relevantExtract: r.relevant_extract || '',
    researchDate: r.research_date,
    verificationStatus: r.verification_status,
    discrepancyNotes: r.discrepancy_notes || '',
    contentHash: r.content_hash || '',
    isDuplicate: Boolean(r.is_duplicate),
    duplicateOfId: r.duplicate_of_id || null,
    createdAt: new Date(r.created_at).toISOString(),
  };
}

function mapPgShortlisted(r: any): CaShortlistedNews {
  return {
    id: r.id,
    sessionId: r.session_id,
    sourceArticleId: r.source_article_id,
    headline: r.headline,
    sourceName: r.source_name,
    originalUrl: r.original_url || '',
    scoreSyllabusRelevance: Number(r.score_syllabus_relevance || 0),
    scoreExamPotential: Number(r.score_exam_potential || 0),
    scoreNationalImportance: Number(r.score_national_importance || 0),
    scoreConceptualDepth: Number(r.score_conceptual_depth || 0),
    scoreCurrentSignificance: Number(r.score_current_significance || 0),
    scoreStaticConnection: Number(r.score_static_connection || 0),
    scoreLongTerm: Number(r.score_long_term || 0),
    totalScore: Number(r.total_score || 0),
    priorityTier: r.priority_tier,
    screeningRationale: r.screening_rationale || '',
    syllabusPapers: Array.isArray(r.syllabus_papers_json) ? r.syllabus_papers_json : [],
    syllabusTopics: Array.isArray(r.syllabus_topics_json) ? r.syllabus_topics_json : [],
    staticDynamic: r.static_dynamic_json || {},
    deepResearch: r.deep_research_json || {},
    status: r.status,
    createdAt: new Date(r.created_at).toISOString(),
    updatedAt: new Date(r.updated_at).toISOString(),
  };
}

function mapPgArticle(r: any): CaGeneratedArticle {
  return {
    id: r.id,
    shortlistedId: r.shortlisted_id || null,
    sessionId: r.session_id || null,
    targetDate: r.target_date,
    priorityTier: r.priority_tier,
    title: r.title,
    gsPaper: r.gs_paper,
    subject: r.subject,
    syllabusMapping: r.syllabus_mapping_json || {},
    staticDynamic: r.static_dynamic_json || {},
    sections: r.sections_json || {},
    teachingNotes: r.teaching_notes_json || {},
    examAngles: r.exam_angles_json || {},
    sourceReferences: Array.isArray(r.source_references_json) ? r.source_references_json : [],
    qaReport: r.qa_report_json || {},
    approvalStatus: r.approval_status,
    versionNumber: Number(r.version_number || 1),
    publishedCapsuleId: r.published_capsule_id || '',
    createdAt: new Date(r.created_at).toISOString(),
    updatedAt: new Date(r.updated_at).toISOString(),
  };
}

function mapPgMcq(r: any): CaGeneratedMcq {
  return {
    id: r.id,
    articleId: r.article_id,
    shortlistedId: r.shortlisted_id || null,
    question: r.question,
    questionFormat: r.question_format || 'Statement-based',
    options: Array.isArray(r.options_json) ? r.options_json : ['', '', '', ''],
    correctAnswer: (r.correct_answer || 'A') as 'A' | 'B' | 'C' | 'D',
    detailedExplanation: r.detailed_explanation || '',
    incorrectOptionsExplanation: r.incorrect_options_explanation_json || { A: '', B: '', C: '', D: '' },
    staticSyllabusConnection: r.static_syllabus_connection || '',
    difficultyLevel: r.difficulty_level || 'Moderate',
    sourceReference: r.source_reference || '',
    qaStatus: (r.qa_status || 'Passed') as 'Passed' | 'Flagged',
    approvalStatus: r.approval_status,
    createdAt: new Date(r.created_at).toISOString(),
    updatedAt: new Date(r.updated_at).toISOString(),
  };
}

function mapPgMains(r: any): CaMainsQuestion {
  return {
    id: r.id,
    articleId: r.article_id,
    shortlistedId: r.shortlisted_id || null,
    question: r.question,
    directiveVerb: r.directive_verb || 'Examine',
    marks: Number(r.marks || 10),
    suggestedWordLimit: Number(r.suggested_word_limit || 150),
    gsPaper: r.gs_paper || 'GS-2',
    syllabusTopic: r.syllabus_topic || '',
    difficultyLevel: r.difficulty_level || 'Moderate',
    keyDimensions: Array.isArray(r.key_dimensions_json) ? r.key_dimensions_json : [],
    suggestedStructure: r.suggested_structure || '',
    approvalStatus: r.approval_status,
    createdAt: new Date(r.created_at).toISOString(),
    updatedAt: new Date(r.updated_at).toISOString(),
  };
}

function mapPgOutline(r: any): CaModelAnswerOutline {
  return {
    id: r.id,
    mainsQuestionId: r.mains_question_id,
    introduction: r.introduction || '',
    mainArguments: Array.isArray(r.main_arguments_json) ? r.main_arguments_json : [],
    multipleDimensions: Array.isArray(r.multiple_dimensions_json) ? r.multiple_dimensions_json : [],
    relevantExamples: Array.isArray(r.relevant_examples_json) ? r.relevant_examples_json : [],
    constitutionalReferences: Array.isArray(r.constitutional_references_json) ? r.constitutional_references_json : [],
    verifiedDataPoints: Array.isArray(r.verified_data_points_json) ? r.verified_data_points_json : [],
    challenges: Array.isArray(r.challenges_json) ? r.challenges_json : [],
    wayForward: r.way_forward || '',
    conclusion: r.conclusion || '',
    updatedAt: new Date(r.updated_at).toISOString(),
  };
}

export async function loadCaIntelligenceWorkspace(): Promise<CaIntelligenceWorkspacePayload> {
  const overview = await loadAgentsOverview();
  const agent = overview.agents.find((a) => a.id === CA_AGENT_ID) || null;
  const agentCfg = overview.configurations.find((c) => c.agentId === CA_AGENT_ID)?.configuration || {};
  const defaults = getDefaultCaScoringSettings();
  const settings: CaScoringSettings = {
    weights: { ...defaults.weights, ...(agentCfg.scoringWeights || {}) },
    thresholds: { ...defaults.thresholds, ...(agentCfg.scoringThresholds || {}) },
    maxPriorityATopicsPerRun: Number(agentCfg.maxPriorityATopicsPerRun ?? defaults.maxPriorityATopicsPerRun),
    maxPriorityBTopicsPerRun: Number(agentCfg.maxPriorityBTopicsPerRun ?? defaults.maxPriorityBTopicsPerRun),
    customEditorialInstructions: String(agentCfg.customEditorialInstructions || agentCfg.customInstructions || defaults.customEditorialInstructions),
    scheduleEnabled: Boolean(agentCfg.scheduleEnabled ?? false),
    scheduleTimeIst: String(agentCfg.scheduleTimeIst || '06:30'),
    agentRunState: agentCfg.agentRunState === 'Paused' ? 'Paused' : 'Idle',
  };

  let data: CaIntelLocalState;
  if (isPostgresEnabled()) {
    const pool = getPool();
    const [sRes, sesRes, saRes, slRes, artRes, mcqRes, mRes, outRes, dvRes, ahRes, pubRes, fbRes, tdRes, elRes] =
      await Promise.all([
        pool.query('SELECT * FROM ca_sources ORDER BY hierarchy_tier ASC, name ASC'),
        pool.query('SELECT * FROM ca_research_sessions ORDER BY created_at DESC LIMIT 60'),
        pool.query('SELECT * FROM ca_source_articles ORDER BY created_at DESC LIMIT 200'),
        pool.query('SELECT * FROM ca_shortlisted_news ORDER BY total_score DESC, created_at DESC LIMIT 200'),
        pool.query('SELECT * FROM ca_generated_articles ORDER BY created_at DESC LIMIT 120'),
        pool.query('SELECT * FROM ca_generated_mcqs ORDER BY created_at DESC LIMIT 300'),
        pool.query('SELECT * FROM ca_mains_questions ORDER BY created_at DESC LIMIT 200'),
        pool.query('SELECT * FROM ca_model_answer_outlines'),
        pool.query('SELECT * FROM ca_draft_versions ORDER BY created_at DESC LIMIT 150'),
        pool.query('SELECT * FROM ca_approval_history ORDER BY created_at DESC LIMIT 150'),
        pool.query('SELECT * FROM ca_published_articles ORDER BY published_at DESC LIMIT 120'),
        pool.query('SELECT * FROM ca_agent_feedback ORDER BY created_at DESC LIMIT 120'),
        pool.query('SELECT * FROM ca_training_documents ORDER BY updated_at DESC LIMIT 120'),
        pool.query('SELECT * FROM ca_execution_logs ORDER BY created_at DESC LIMIT 250'),
      ]);

    data = {
      sources: sRes.rows.map(mapPgSource),
      sessions: sesRes.rows.map(mapPgSession),
      sourceArticles: saRes.rows.map(mapPgSourceArticle),
      shortlistedNews: slRes.rows.map(mapPgShortlisted),
      articles: artRes.rows.map(mapPgArticle),
      mcqs: mcqRes.rows.map(mapPgMcq),
      mainsQuestions: mRes.rows.map(mapPgMains),
      outlines: outRes.rows.map(mapPgOutline),
      draftVersions: dvRes.rows.map((r) => ({
        id: r.id,
        articleId: r.article_id,
        versionNumber: Number(r.version_number),
        snapshot: r.snapshot_json || {},
        editedBy: r.edited_by,
        changeSummary: r.change_summary || '',
        createdAt: new Date(r.created_at).toISOString(),
      })),
      approvalHistory: ahRes.rows.map((r) => ({
        id: r.id,
        articleId: r.article_id || null,
        entityType: r.entity_type,
        entityId: r.entity_id,
        action: r.action,
        previousStatus: r.previous_status,
        newStatus: r.new_status,
        reviewerNotes: r.reviewer_notes || '',
        reviewedBy: r.reviewed_by || 'admin',
        createdAt: new Date(r.created_at).toISOString(),
      })),
      publishedArticles: pubRes.rows.map((r) => ({
        id: r.id,
        generatedArticleId: r.generated_article_id || null,
        currentAffairsCapsuleId: r.current_affairs_capsule_id,
        title: r.title,
        gsPaper: r.gs_paper,
        subject: r.subject || '',
        publishedDate: r.published_date,
        publishedBy: r.published_by || 'admin',
        publishedAt: new Date(r.published_at).toISOString(),
      })),
      feedbackList: fbRes.rows.map((r) => ({
        id: r.id,
        articleId: r.article_id || null,
        feedbackType: r.feedback_type,
        subjectScope: r.subject_scope || 'All Subjects',
        instructionText: r.instruction_text,
        isActive: Boolean(r.is_active),
        createdBy: r.created_by || 'admin',
        createdAt: new Date(r.created_at).toISOString(),
      })),
      trainingDocs: tdRes.rows.map((r) => ({
        id: r.id,
        title: r.title,
        docCategory: r.doc_category,
        subjectTag: r.subject_tag || 'General Studies',
        contentText: r.content_text,
        sourceReference: r.source_reference || '',
        isActive: Boolean(r.is_active),
        uploadedBy: r.uploaded_by || 'admin',
        createdAt: new Date(r.created_at).toISOString(),
        updatedAt: new Date(r.updated_at).toISOString(),
      })),
      executionLogs: elRes.rows.map((r) => ({
        id: r.id,
        sessionId: r.session_id || null,
        stageName: r.stage_name,
        stageStatus: r.stage_status,
        message: r.message,
        details: r.details_json || {},
        createdAt: new Date(r.created_at).toISOString(),
      })),
    };
  } else {
    data = readLocalCaIntel();
  }

  const today = getTodayIstDate();
  const perm = await checkAgentPermission(CA_AGENT_ID, 'current_affairs', 'Create');
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();

  const stats = {
    newsDiscoveredToday: data.sourceArticles.filter((a) => a.researchDate === today && !a.isDuplicate).length,
    newsShortlisted: data.shortlistedNews.filter((n) => n.priorityTier === 'Priority A' || n.priorityTier === 'Priority B').length,
    priorityAArticles: data.articles.filter((a) => a.priorityTier === 'Priority A').length,
    priorityBArticles: data.articles.filter((a) => a.priorityTier === 'Priority B').length,
    draftsGenerated: data.articles.length,
    mcqsGenerated: data.mcqs.length,
    mainsQuestionsGenerated: data.mainsQuestions.length,
    pendingApproval: data.articles.filter((a) => a.approvalStatus === 'Pending Approval' || a.approvalStatus === 'Revision Requested').length,
    articlesPublished: data.publishedArticles.length,
    failedTasks: data.sessions.filter((s) => s.status === 'Failed').length,
  };

  return {
    agent: agent
      ? {
          ...agent,
          name:
            agent.name === 'Current Affairs Agent'
              ? 'Notutorr Senior Current Affairs Faculty'
              : agent.name,
        }
      : null,
    aiConfigured: Boolean(apiKey && apiKey !== 'none'),
    permissionStatus: perm,
    stats,
    settings,
    ...data,
  };
}

export async function saveCaScoringAndScheduleSettings(
  patch: Partial<CaScoringSettings>,
  actor: string,
): Promise<CaScoringSettings> {
  const ws = await loadCaIntelligenceWorkspace();
  const next: CaScoringSettings = {
    ...ws.settings,
    ...patch,
    weights: { ...ws.settings.weights, ...(patch.weights || {}) },
    thresholds: { ...ws.settings.thresholds, ...(patch.thresholds || {}) },
  };
  const overview = await loadAgentsOverview();
  const cfg = overview.configurations.find((c) => c.agentId === CA_AGENT_ID)?.configuration || {};

  await updateAgentAndConfig(CA_AGENT_ID, {
    configuration: {
      ...cfg,
      targetModule: 'Current Affairs',
      scoringWeights: next.weights,
      scoringThresholds: next.thresholds,
      maxPriorityATopicsPerRun: next.maxPriorityATopicsPerRun,
      maxPriorityBTopicsPerRun: next.maxPriorityBTopicsPerRun,
      customEditorialInstructions: next.customEditorialInstructions,
      scheduleEnabled: next.scheduleEnabled,
      scheduleTimeIst: next.scheduleTimeIst,
      agentRunState: next.agentRunState,
    },
    actor,
  });

  return next;
}

export async function upsertCaSourceRecord(payload: Partial<CaSource>): Promise<CaSource> {
  const id = payload.id || `src-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
  const now = new Date().toISOString();
  const rec: CaSource = {
    id,
    name: String(payload.name || '').trim() || 'Authorized Source',
    category: String(payload.category || 'Custom'),
    hierarchyTier: payload.hierarchyTier || 'Research & International',
    feedUrl: String(payload.feedUrl || '').trim(),
    websiteUrl: String(payload.websiteUrl || '').trim(),
    isEnabled: payload.isEnabled !== false,
    isAuthorized: payload.isAuthorized !== false,
    fetchFrequencyHours: Number(payload.fetchFrequencyHours || 24),
    lastFetchedAt: payload.lastFetchedAt || null,
    createdAt: payload.createdAt || now,
    updatedAt: now,
  };

  if (isPostgresEnabled()) {
    const res = await getPool().query(
      `INSERT INTO ca_sources (id, name, category, hierarchy_tier, feed_url, website_url, is_enabled, is_authorized, fetch_frequency_hours, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,NOW())
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name, category = EXCLUDED.category, hierarchy_tier = EXCLUDED.hierarchy_tier,
         feed_url = EXCLUDED.feed_url, website_url = EXCLUDED.website_url, is_enabled = EXCLUDED.is_enabled,
         is_authorized = EXCLUDED.is_authorized, fetch_frequency_hours = EXCLUDED.fetch_frequency_hours, updated_at = NOW()
       RETURNING *`,
      [rec.id, rec.name, rec.category, rec.hierarchyTier, rec.feedUrl, rec.websiteUrl, rec.isEnabled, rec.isAuthorized, rec.fetchFrequencyHours],
    );
    return mapPgSource(res.rows[0]);
  }

  const local = readLocalCaIntel();
  const idx = local.sources.findIndex((s) => s.id === id);
  if (idx >= 0) local.sources[idx] = rec;
  else local.sources.push(rec);
  writeLocalCaIntel(local);
  return rec;
}

export async function deleteCaSourceRecord(sourceId: string): Promise<void> {
  if (isPostgresEnabled()) {
    await getPool().query('DELETE FROM ca_sources WHERE id = $1', [sourceId]);
    return;
  }
  const local = readLocalCaIntel();
  local.sources = local.sources.filter((s) => s.id !== sourceId);
  writeLocalCaIntel(local);
}

export async function saveTrainingDocRecord(payload: Partial<CaTrainingDocument>, actor: string): Promise<CaTrainingDocument> {
  const id = payload.id || `trdoc-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
  const now = new Date().toISOString();
  const doc: CaTrainingDocument = {
    id,
    title: String(payload.title || '').trim() || 'UPSC Reference Document',
    docCategory: (payload.docCategory || 'Editorial Guideline') as CaTrainingDocument['docCategory'],
    subjectTag: String(payload.subjectTag || 'General Studies'),
    contentText: String(payload.contentText || '').trim(),
    sourceReference: String(payload.sourceReference || '').trim(),
    isActive: payload.isActive !== false,
    uploadedBy: actor,
    createdAt: payload.createdAt || now,
    updatedAt: now,
  };
  if (!doc.contentText) throw Object.assign(new Error('Document text content is required'), { statusCode: 400 });

  if (isPostgresEnabled()) {
    await getPool().query(
      `INSERT INTO ca_training_documents (id, title, doc_category, subject_tag, content_text, source_reference, is_active, uploaded_by, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW())
       ON CONFLICT (id) DO UPDATE SET
         title = EXCLUDED.title, doc_category = EXCLUDED.doc_category, subject_tag = EXCLUDED.subject_tag,
         content_text = EXCLUDED.content_text, source_reference = EXCLUDED.source_reference,
         is_active = EXCLUDED.is_active, updated_at = NOW()`,
      [doc.id, doc.title, doc.docCategory, doc.subjectTag, doc.contentText, doc.sourceReference, doc.isActive, actor],
    );
    return doc;
  }

  const local = readLocalCaIntel();
  const idx = local.trainingDocs.findIndex((d) => d.id === id);
  if (idx >= 0) local.trainingDocs[idx] = doc;
  else local.trainingDocs.unshift(doc);
  writeLocalCaIntel(local);
  return doc;
}

export async function deleteTrainingDocRecord(docId: string): Promise<void> {
  if (isPostgresEnabled()) {
    await getPool().query('DELETE FROM ca_training_documents WHERE id = $1', [docId]);
    return;
  }
  const local = readLocalCaIntel();
  local.trainingDocs = local.trainingDocs.filter((d) => d.id !== docId);
  writeLocalCaIntel(local);
}

export async function saveAgentFeedbackRecord(payload: Partial<CaAgentFeedback>, actor: string): Promise<CaAgentFeedback> {
  const id = payload.id || `cafb-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
  const now = new Date().toISOString();
  const rec: CaAgentFeedback = {
    id,
    articleId: payload.articleId || null,
    feedbackType: (payload.feedbackType || 'Editorial Standard') as CaAgentFeedback['feedbackType'],
    subjectScope: String(payload.subjectScope || 'All Subjects'),
    instructionText: String(payload.instructionText || '').trim(),
    isActive: payload.isActive !== false,
    createdBy: actor,
    createdAt: now,
  };
  if (!rec.instructionText) throw Object.assign(new Error('Feedback instruction text is required'), { statusCode: 400 });

  if (isPostgresEnabled()) {
    await getPool().query(
      `INSERT INTO ca_agent_feedback (id, article_id, feedback_type, subject_scope, instruction_text, is_active, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [rec.id, rec.articleId, rec.feedbackType, rec.subjectScope, rec.instructionText, rec.isActive, actor],
    );
    return rec;
  }

  const local = readLocalCaIntel();
  local.feedbackList.unshift(rec);
  writeLocalCaIntel(local);
  return rec;
}

export async function deleteAgentFeedbackRecord(fbId: string): Promise<void> {
  if (isPostgresEnabled()) {
    await getPool().query('DELETE FROM ca_agent_feedback WHERE id = $1', [fbId]);
    return;
  }
  const local = readLocalCaIntel();
  local.feedbackList = local.feedbackList.filter((f) => f.id !== fbId);
  writeLocalCaIntel(local);
}
