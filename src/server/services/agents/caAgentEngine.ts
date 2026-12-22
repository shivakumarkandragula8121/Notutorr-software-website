import { GoogleGenAI } from '@google/genai';
import { db } from '../../database/db';
import type { AdminNewsCapsule } from '../../../types/admin';
import type { AgentSourceConfig, CaAgentRunRequest } from '../../../types/agents';
import {
  checkAgentPermission,
  createAgentTaskRecord,
  finishAgentTaskRecord,
  loadAgentsOverview,
  recordAgentAuditLog,
  updateAgentAndConfig,
} from './agentsStore';

export const CA_AGENT_ID = 'agent-01-current-affairs';

export const DEFAULT_CA_SOURCES: AgentSourceConfig[] = [
  {
    id: 'src-pib',
    name: 'PIB (Press Information Bureau)',
    category: 'PIB',
    url: 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3',
    enabled: true,
  },
  {
    id: 'src-hindu',
    name: 'The Hindu (National)',
    category: 'Newspaper',
    url: 'https://www.thehindu.com/news/national/feeder/default.rss',
    enabled: true,
  },
  {
    id: 'src-ie-explained',
    name: 'The Indian Express (Explained)',
    category: 'Newspaper',
    url: 'https://indianexpress.com/section/explained/feed/',
    enabled: true,
  },
  {
    id: 'src-prs',
    name: 'PRS Legislative Research',
    category: 'Research',
    url: 'https://prsindia.org/rss.xml',
    enabled: true,
  },
  {
    id: 'src-dte',
    name: 'Down To Earth (Environment & S&T)',
    category: 'Research',
    url: 'https://www.downtoearth.org.in/rss/news',
    enabled: false,
  },
];

export const DEFAULT_CA_INSTRUCTIONS =
  'Prioritize Constitutional/Governance bills, Supreme Court judgments, RBI/Economy policy, International groupings, Environment treaties, and PIB flagship schemes. Avoid pure political party news, crime, or celebrity news.';

interface RawFeedItem {
  title: string;
  link: string;
  description: string;
  pubDate: string;
  sourceName: string;
}

interface GeneratedCapsulePayload {
  title: string;
  gsPaper: string;
  subject: string;
  source: string;
  sourceUrl?: string;
  tags: string[];
  summary: string;
  editorialAnalysis: string;
  keyFacts: string[];
  prelimsMcq?: {
    question: string;
    options: [string, string, string, string];
    correctAnswer: 'A' | 'B' | 'C' | 'D';
    explanation: string;
  };
  mainsPracticeQuestion?: {
    question: string;
    marks: number;
    wordLimit: number;
    modelFramework: string;
  };
}

function stripHtmlAndDecode(input: string): string {
  return input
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

function parseRssOrAtom(xml: string, sourceName: string): RawFeedItem[] {
  const items: RawFeedItem[] = [];
  const rssMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
  for (const block of rssMatches.slice(0, 12)) {
    const title = extractTag(block, 'title');
    const link = extractTag(block, 'link');
    const description = extractTag(block, 'description') || extractTag(block, 'content:encoded');
    const pubDate = extractTag(block, 'pubDate') || extractTag(block, 'dc:date');
    if (title) items.push({ title, link, description, pubDate, sourceName });
  }

  if (items.length === 0) {
    const atomMatches = xml.match(/<entry\b[\s\S]*?<\/entry>/gi) || [];
    for (const block of atomMatches.slice(0, 12)) {
      const title = extractTag(block, 'title');
      const linkMatch = block.match(/<link[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
      const link = linkMatch ? linkMatch[1] : extractTag(block, 'link');
      const description = extractTag(block, 'summary') || extractTag(block, 'content');
      const pubDate = extractTag(block, 'updated') || extractTag(block, 'published');
      if (title) items.push({ title, link, description, pubDate, sourceName });
    }
  }
  return items;
}

async function fetchSourceFeed(source: AgentSourceConfig): Promise<RawFeedItem[]> {
  try {
    const res = await fetch(source.url, {
      headers: {
        'User-Agent': 'Notutorr-CA-Agent/2.0 (+https://notutorr.com)',
        Accept: 'application/rss+xml, application/xml, text/xml, */*',
      },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return [];
    const text = await res.text();
    return parseRssOrAtom(text, source.name);
  } catch {
    return [];
  }
}

function getTodayIstDate(): string {
  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 10);
}

export async function getCaWorkspaceData() {
  const overview = await loadAgentsOverview();
  const agent = overview.agents.find((a) => a.id === CA_AGENT_ID) || null;
  const cfg = overview.configurations.find((c) => c.agentId === CA_AGENT_ID) || null;
  const rawCfg = cfg?.configuration || {};

  const sources: AgentSourceConfig[] =
    Array.isArray(rawCfg.sources) && rawCfg.sources.length > 0 ? rawCfg.sources : DEFAULT_CA_SOURCES;

  const allCapsules = db.get().currentAffairs || [];
  const drafts = allCapsules.filter((c) => !c.isPublished).slice(0, 30);
  const recentAgentCapsules = allCapsules.filter((c) => String(c.id).startsWith('ca-agent-')).slice(0, 30);

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const aiConfigured = Boolean(apiKey && apiKey !== 'none');

  const permCheck = await checkAgentPermission(CA_AGENT_ID, 'current_affairs', 'Create');

  return {
    agent,
    aiConfigured,
    permissionStatus: permCheck,
    caSettings: {
      sources,
      maxArticlesPerRun: Math.min(15, Math.max(1, Number(rawCfg.maxArticlesPerRun || 6))),
      autoPublish: Boolean(rawCfg.autoPublish ?? false),
      customInstructions: String(rawCfg.customInstructions || DEFAULT_CA_INSTRUCTIONS),
      scheduleMode: String(rawCfg.scheduleMode || 'Manual Execution Ready'),
    },
    drafts,
    recentAgentCapsules,
  };
}

export async function saveCaWorkspaceSettings(
  patch: {
    sources?: AgentSourceConfig[];
    maxArticlesPerRun?: number;
    autoPublish?: boolean;
    customInstructions?: string;
    scheduleMode?: string;
  },
  actor: string,
) {
  const current = await getCaWorkspaceData();
  const overview = await loadAgentsOverview();
  const cfg = overview.configurations.find((c) => c.agentId === CA_AGENT_ID);
  const nextConfiguration = {
    ...(cfg?.configuration || {}),
    targetModule: 'Current Affairs',
    sources: Array.isArray(patch.sources) ? patch.sources : current.caSettings.sources,
    maxArticlesPerRun: Math.min(
      15,
      Math.max(1, Number(patch.maxArticlesPerRun ?? current.caSettings.maxArticlesPerRun) || 6),
    ),
    autoPublish:
      typeof patch.autoPublish === 'boolean' ? patch.autoPublish : current.caSettings.autoPublish,
    customInstructions:
      patch.customInstructions !== undefined
        ? String(patch.customInstructions)
        : current.caSettings.customInstructions,
    scheduleMode: patch.scheduleMode || current.caSettings.scheduleMode,
  };

  await updateAgentAndConfig(CA_AGENT_ID, {
    configuration: nextConfiguration,
    actor,
  });

  return (await getCaWorkspaceData()).caSettings;
}

export async function runCurrentAffairsAgentTask(request: CaAgentRunRequest, actor: string) {
  const perm = await checkAgentPermission(CA_AGENT_ID, 'current_affairs', 'Create');
  if (!perm.allowed) {
    await recordAgentAuditLog({
      agentId: CA_AGENT_ID,
      agentName: 'Current Affairs Agent',
      eventType: 'ca_execution_blocked',
      description: `Blocked CA Agent execution attempt by ${actor}: ${perm.reason}`,
      metadata: { actor, resource: 'current_affairs', action: 'Create' },
    });
    throw Object.assign(new Error(perm.reason), {
      statusCode: perm.reason.includes('Emergency Stop') ? 423 : 403,
    });
  }

  const workspace = await getCaWorkspaceData();
  const targetDate = request.date || getTodayIstDate();
  const maxArticles = Math.min(
    15,
    Math.max(1, Number(request.maxArticles ?? workspace.caSettings.maxArticlesPerRun) || 6),
  );
  // Enforce approval_required: if permission requires approval, force draft review mode!
  const requestedAutoPublish =
    typeof request.autoPublish === 'boolean' ? request.autoPublish : workspace.caSettings.autoPublish;
  const effectivePublish = perm.approvalRequired ? false : requestedAutoPublish;
  const customInstructions = (request.customInstructions ?? workspace.caSettings.customInstructions).trim();

  const startedMs = Date.now();
  const taskRecord = await createAgentTaskRecord({
    agentId: CA_AGENT_ID,
    agentName: 'Current Affairs Agent',
    taskName: `Generate Daily UPSC CA Brief (${targetDate})`,
    taskStatus: 'Running',
  });

  try {
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey || apiKey === 'none') {
      throw new Error(
        'GEMINI_API_KEY is not configured on the backend server (.env). Add a valid Gemini API key to execute AI synthesis.',
      );
    }

    let rawItems: RawFeedItem[] = [];
    if (request.manualInputText && request.manualInputText.trim().length > 20) {
      rawItems = [
        {
          title: request.manualSourceName || 'Admin Submitted Newspaper / PIB Brief',
          link: request.manualSourceUrl || '',
          description: request.manualInputText.trim().slice(0, 18000),
          pubDate: targetDate,
          sourceName: request.manualSourceName || 'PIB / Newspaper Input',
        },
      ];
    } else {
      const selectedSources = workspace.caSettings.sources.filter((s) =>
        request.sourceIds && request.sourceIds.length > 0 ? request.sourceIds.includes(s.id) : s.enabled,
      );
      if (selectedSources.length === 0) {
        throw new Error('No Current Affairs sources are enabled. Enable a feed or use Manual Digest mode.');
      }
      const feedResults = await Promise.all(selectedSources.map(fetchSourceFeed));
      rawItems = feedResults.flat();
      if (rawItems.length === 0) {
        throw new Error(
          'Could not retrieve articles from selected RSS/PIB feeds. Try pasting editorial/PIB text in Manual Digest mode.',
        );
      }
    }

    const existingTitles = new Set(
      (db.get().currentAffairs || [])
        .filter((c) => c.date === targetDate)
        .map((c) => c.title.toLowerCase().trim()),
    );

    const feedPayload = rawItems.slice(0, 35).map((item, idx) => ({
      index: idx + 1,
      source: item.sourceName,
      title: item.title,
      link: item.link,
      pubDate: item.pubDate,
      excerpt: item.description.slice(0, 900),
    }));

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are the Notutorr CA Agent — a senior UPSC Civil Services Examination (CSE) Current Affairs Editor following the Clean-Room Originality Pipeline.
Target Date: ${targetDate}
Maximum Capsules to Generate: ${maxArticles}

Editorial & Quality Rules (LOCKED):
- ${customInstructions || DEFAULT_CA_INSTRUCTIONS}
- 100% ORIGINAL WRITING ONLY: Never copy newspaper or coaching-site sentences verbatim; synthesize fresh academic prose from verified facts.
- NEVER include internal labels such as "Tier 1", "Tier 2", "Tier 3", "Est. Study Time", "Edition v3.0", or "Professor Edition".
- Every article MUST connect Dynamic news to Static UPSC foundations (Constitutional Articles, Acts, Ministries, Committees, Supreme Court verdicts, Treaties, or Geography/Science concepts).
- Include at least 1 value-addition hook (committee report, official data point, judicial precedent, or GS-4 Ethics/Essay takeaway) in editorialAnalysis.
- Every Prelims MCQ must use authentic UPSC formats ("How many of the above statements are correct?", Statement-I/Statement-II, or Pair-Matching) and explicitly name the trap in the explanation.
- Every Mains question must use official UPSC directive words (Examine, Critically Analyse, Discuss, Evaluate) with an Intro -> Body Dimensions -> Way Forward -> Conclusion blueprint.

Already existing titles for ${targetDate} (do NOT duplicate these):
${Array.from(existingTitles).join('\n') || 'None'}

Input News / PIB Items:
${JSON.stringify(feedPayload, null, 2)}

Task:
1. Select up to ${maxArticles} distinct, highest-yield UPSC topics from the input items (deduplicate overlapping stories).
2. Return ONLY a valid JSON array (no markdown fences) of objects with:
{
  "title": "Clear UPSC exam-angle headline",
  "gsPaper": "GS-1" | "GS-2" | "GS-3" | "GS-4",
  "subject": "Polity & Governance | International Relations (IR) | Indian Economy & Development | Environment, Ecology & Climate | Science & Technology | Internal Security & Defence | Indian Heritage, Art & Culture | Modern Indian History | Geography & Disaster Management | Social Justice & Welfare | Ethics, Integrity & Aptitude",
  "source": "Exact source name",
  "sourceUrl": "Original link if available",
  "tags": ["tag1", "tag2", "tag3"],
  "summary": "Concise 2-3 sentence (55-80 word) 'Why in the News?' overview with **bolded** key names, dates, and numbers.",
  "editorialAnalysis": "Well-structured, easy-to-scan UPSC notes using clean sub-headings followed by crisp bullet points (NO dense walls of text). Format each sub-section as:\n\n**Background & Static Linkage**\n- **Key point 1:** concise 1-2 line explanation with Constitutional Articles, Acts, or Ministries.\n- **Key point 2:** ...\n\n**Key Dimensions & Provisions**\n- **Point 1:** ...\n- **Point 2:** ...\n\n**Challenges & Way Forward**\n- **Challenge:** ...\n- **Way Forward:** ... (include Committee/Report/SC judgment/data)\n- **GS-4 Ethics / Essay Hook:** 1-line value-based takeaway.",
  "keyFacts": ["Prelims Fact 1 (exact ministry/act/article/year)", "Prelims Fact 2", "Prelims Fact 3", "Prelims Fact 4", "Prelims Fact 5", "Prelims Fact 6"],
  "prelimsMcq": {
    "question": "UPSC Prelims style statement-based / how-many / pair-matching question",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": "A",
    "explanation": "Statement-by-statement explanation explicitly calling out the trap word/concept."
  },
  "mainsPracticeQuestion": {
    "question": "UPSC Mains analytical question with directive word",
    "marks": 15,
    "wordLimit": 250,
    "modelFramework": "Intro -> Body points -> Way Forward -> Conclusion"
  }
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.3,
      },
    });

    const rawText = (response.text || '').trim();
    const cleanedJson = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleanedJson) as GeneratedCapsulePayload[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      throw new Error('AI synthesis returned zero structured capsules.');
    }

    const shouldAutoPublish = actor === 'daily-scheduler' && effectivePublish === true;
    const nowIso = new Date().toISOString();
    const createdCapsules: AdminNewsCapsule[] = [];

    db.update((draft) => {
      let nextSerial = draft.currentAffairs.length + 1;
      for (const item of parsed.slice(0, maxArticles)) {
        if (!item?.title) continue;
        const id = `ca-agent-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const capsule: AdminNewsCapsule = {
          id,
          serialNumber: nextSerial++,
          date: targetDate,
          title: item.title.trim(),
          gsPaper: item.gsPaper || 'GS-2',
          subject: item.subject || 'Polity & Governance',
          source: item.source || 'PIB (Press Information Bureau)',
          sourceUrl: item.sourceUrl || '',
          tags: Array.isArray(item.tags) ? item.tags.slice(0, 6) : ['UPSC', 'Current Affairs'],
          articleContent: item.summary || '',
          summary: item.summary || '',
          editorialAnalysis: item.editorialAnalysis || '',
          keyFacts: Array.isArray(item.keyFacts) ? item.keyFacts : [],
          prelimsMcq: item.prelimsMcq
            ? {
                question: item.prelimsMcq.question,
                options: item.prelimsMcq.options,
                correctAnswer: item.prelimsMcq.correctAnswer || 'A',
                explanation: item.prelimsMcq.explanation || '',
              }
            : undefined,
          mainsPracticeQuestion: item.mainsPracticeQuestion
            ? {
                question: item.mainsPracticeQuestion.question,
                marks: item.mainsPracticeQuestion.marks || 15,
                wordLimit: item.mainsPracticeQuestion.wordLimit || 250,
                modelFramework: item.mainsPracticeQuestion.modelFramework || '',
              }
            : undefined,
          // Auto-publish allowed ONLY for the scheduled 7:00 PM IST daily-scheduler run when enabled
          isPublished: shouldAutoPublish,
          createdAt: nowIso,
        };
        draft.currentAffairs.unshift(capsule);
        createdCapsules.push(capsule);
      }
    });

    const durationStr = `${((Date.now() - startedMs) / 1000).toFixed(1)}s`;
    await finishAgentTaskRecord({
      taskId: taskRecord.id,
      agentId: CA_AGENT_ID,
      taskStatus: 'Successful',
      executionDuration: durationStr,
    });

    const summaryMsg = `Generated ${createdCapsules.length} UPSC Current Affairs capsule(s) for ${targetDate} from ${rawItems.length} fetched item(s) (${
      shouldAutoPublish ? 'Auto-Published Live (7:00 PM IST Schedule)' : 'Saved as Drafts — Waiting for Admin Approval'
    }).`;

    await recordAgentAuditLog({
      agentId: CA_AGENT_ID,
      agentName: 'Current Affairs Agent',
      taskId: taskRecord.id,
      eventType: 'ca_run_completed',
      description: summaryMsg,
      metadata: {
        actor,
        targetDate,
        fetchedCount: rawItems.length,
        generatedCount: createdCapsules.length,
        draftsOnly: true,
      },
    });

    return {
      taskId: taskRecord.id,
      duration: durationStr,
      fetchedCount: rawItems.length,
      capsules: createdCapsules,
      publishedImmediately: false,
      summary: summaryMsg,
    };
  } catch (err: any) {
    const durationStr = `${((Date.now() - startedMs) / 1000).toFixed(1)}s`;
    const errMsg = err?.message || 'CA Agent execution failed';
    await finishAgentTaskRecord({
      taskId: taskRecord.id,
      agentId: CA_AGENT_ID,
      taskStatus: 'Failed',
      executionDuration: durationStr,
      errorDetails: errMsg,
    });
    await recordAgentAuditLog({
      agentId: CA_AGENT_ID,
      agentName: 'Current Affairs Agent',
      taskId: taskRecord.id,
      eventType: 'ca_run_failed',
      description: `CA Agent run failed: ${errMsg}`,
      metadata: { actor, targetDate },
    });
    throw Object.assign(new Error(errMsg), { statusCode: 400 });
  }
}

export async function publishCaDraftCapsule(capsuleId: string, actor: string) {
  let updated: AdminNewsCapsule | null = null;
  db.update((draft) => {
    const item = draft.currentAffairs.find((c) => c.id === capsuleId);
    if (item) {
      item.isPublished = true;
      updated = item;
    }
  });
  if (!updated) throw Object.assign(new Error('Draft capsule not found'), { statusCode: 404 });

  await recordAgentAuditLog({
    agentId: CA_AGENT_ID,
    agentName: 'Current Affairs Agent',
    eventType: 'ca_capsule_published',
    description: `Published CA capsule "${(updated as AdminNewsCapsule).title}" to live Current Affairs by ${actor}.`,
    metadata: { capsuleId, actor },
  });
  return updated;
}

export async function discardCaDraftCapsule(capsuleId: string, actor: string) {
  let removedTitle = '';
  let removed = false;
  db.update((draft) => {
    const target = draft.currentAffairs.find((c) => c.id === capsuleId);
    if (target) {
      removedTitle = target.title;
      draft.currentAffairs = draft.currentAffairs.filter((c) => c.id !== capsuleId);
      removed = true;
    }
  });
  if (!removed) throw Object.assign(new Error('Draft capsule not found'), { statusCode: 404 });

  await recordAgentAuditLog({
    agentId: CA_AGENT_ID,
    agentName: 'Current Affairs Agent',
    eventType: 'ca_draft_discarded',
    description: `Discarded CA draft "${removedTitle}" (${capsuleId}) by ${actor}.`,
    metadata: { capsuleId, actor },
  });
}
