import { GoogleGenAI } from '@google/genai';
import { db } from '../../database/db';
import { AdminNewsCapsule } from '../../../types/admin';
import {
  AgentCardMeta,
  AgentRunLog,
  AgentSourceConfig,
  CaAgentConfig,
  CaAgentRunRequest,
  NotutorrAgentsState,
} from '../../../types/agents';

export const AGENT_CATALOG: AgentCardMeta[] = [
  {
    id: 'ca-agent',
    code: 'CA-01',
    name: 'Current Affairs Agent',
    tagline: 'Reads Newspapers & PIB, writes UPSC Daily Current Affairs',
    description:
      'Ingests daily PIB releases, The Hindu, Indian Express, PRS, and Down To Earth feeds, filters UPSC-relevant news, maps GS Papers I–IV, and drafts structured capsules with Prelims MCQs & Mains questions.',
    status: 'live',
    capabilities: [
      'PIB & Newspaper RSS ingestion',
      'UPSC syllabus & GS Paper (I–IV) classification',
      'Editorial analysis, key facts & Prelims/Mains Qs',
      'Draft review queue or auto-publish to Current Affairs',
    ],
    accentColor: 'emerald',
  },
  {
    id: 'test-series-agent',
    code: 'TS-02',
    name: 'Test Series Agent',
    tagline: 'Generates UPSC Prelims MCQs & Mains Test Papers',
    description:
      'Builds subject-wise and full-length mock tests aligned with UPSC Prelims & Mains trends, complete with detailed explanations and difficulty calibration.',
    status: 'live',
    capabilities: [
      'Statement-based & pair-matching Prelims MCQs',
      'CA-linked static + dynamic test generation',
      'Automated Mains model answers & rubrics',
    ],
    accentColor: 'indigo',
  },
  {
    id: 'notutorr-ai-agent',
    code: 'AI-03',
    name: 'Notutorr AI Agent',
    tagline: 'Maintains Knowledge Engine, Citations & Tutor Quality',
    description:
      'Monitors Avish AI Tutor knowledge briefs, verifies UPSC source citations, updates syllabus mappings, and audits answer quality across student tiers.',
    status: 'live',
    capabilities: [
      'Knowledge brief verification & refresh',
      'Approved UPSC source citation auditing',
      'Evaluation benchmark regression checks',
    ],
    accentColor: 'violet',
  },
  {
    id: 'mentorship-agent',
    code: 'MN-04',
    name: 'Mentorship AI Agent',
    tagline: 'Tracks Aspirant Progress & Adaptive Study Plans',
    description:
      'Analyzes student test performance, study hours, and answer-writing consistency to recommend personalized daily targets and revision nudges.',
    status: 'live',
    capabilities: [
      'Weak-area detection across GS subjects',
      'Adaptive daily & weekly study plan nudges',
      'Mains answer-writing consistency alerts',
    ],
    accentColor: 'amber',
  },
];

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

export function getDefaultAgentsState(): NotutorrAgentsState {
  return {
    caConfig: {
      enabled: true,
      maxArticlesPerRun: 6,
      autoPublish: false,
      scheduleEnabled: false,
      scheduleTimeIst: '07:00',
      customInstructions:
        'Prioritize Constitutional/Governance bills, Supreme Court judgments, RBI/Economy policy, International groupings, Environment treaties, and PIB flagship schemes. Avoid pure political party news, crime, or celebrity news.',
      sources: DEFAULT_CA_SOURCES,
    },
    runs: [],
  };
}

export function getAgentsState(): NotutorrAgentsState {
  const raw = (db.get() as any)?.notutorrAgents as Partial<NotutorrAgentsState> | undefined;
  const defaults = getDefaultAgentsState();
  if (!raw) return defaults;

  return {
    caConfig: {
      ...defaults.caConfig,
      ...(raw.caConfig || {}),
      sources:
        Array.isArray(raw.caConfig?.sources) && raw.caConfig!.sources.length > 0
          ? raw.caConfig!.sources
          : defaults.caConfig.sources,
    },
    runs: Array.isArray(raw.runs) ? raw.runs : [],
    lastAiAudit: raw.lastAiAudit,
    lastMentorshipPlan: raw.lastMentorshipPlan,
  };
}

export function updateCaAgentConfig(patch: Partial<CaAgentConfig>): CaAgentConfig {
  const current = getAgentsState();
  const nextConfig: CaAgentConfig = {
    ...current.caConfig,
    ...patch,
    maxArticlesPerRun: Math.min(15, Math.max(1, Number(patch.maxArticlesPerRun ?? current.caConfig.maxArticlesPerRun) || 6)),
    sources: Array.isArray(patch.sources) ? patch.sources : current.caConfig.sources,
  };

  db.update((draft) => {
    const d = draft as any;
    d.notutorrAgents = {
      ...getAgentsState(),
      caConfig: nextConfig,
    };
  });

  return nextConfig;
}

interface RawFeedItem {
  title: string;
  link: string;
  description: string;
  pubDate: string;
  sourceName: string;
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
    if (title) {
      items.push({ title, link, description, pubDate, sourceName });
    }
  }

  if (items.length === 0) {
    const atomMatches = xml.match(/<entry\b[\s\S]*?<\/entry>/gi) || [];
    for (const block of atomMatches.slice(0, 12)) {
      const title = extractTag(block, 'title');
      const linkMatch = block.match(/<link[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
      const link = linkMatch ? linkMatch[1] : extractTag(block, 'link');
      const description = extractTag(block, 'summary') || extractTag(block, 'content');
      const pubDate = extractTag(block, 'updated') || extractTag(block, 'published');
      if (title) {
        items.push({ title, link, description, pubDate, sourceName });
      }
    }
  }

  return items;
}

async function fetchSourceFeed(source: AgentSourceConfig): Promise<RawFeedItem[]> {
  try {
    const res = await fetch(source.url, {
      headers: {
        'User-Agent': 'Notutorr-CA-Agent/1.0 (+https://notutorr.com)',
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
  prelimsMcq: {
    question: string;
    options: [string, string, string, string];
    correctAnswer: 'A' | 'B' | 'C' | 'D';
    explanation: string;
  };
  mainsPracticeQuestion: {
    question: string;
    marks: number;
    wordLimit: number;
    modelFramework: string;
  };
}

export function recordRunLog(run: AgentRunLog, extraPatch?: Partial<NotutorrAgentsState>) {
  db.update((draft) => {
    const d = draft as any;
    const state = getAgentsState();
    const filtered = state.runs.filter((r) => r.id !== run.id);
    d.notutorrAgents = {
      ...state,
      ...(extraPatch || {}),
      caConfig:
        run.agentId === 'ca-agent'
          ? {
              ...state.caConfig,
              lastRunAt: run.finishedAt || run.startedAt,
            }
          : state.caConfig,
      runs: [run, ...filtered].slice(0, 30),
    };
  });
}

export async function runCaAgent(request: CaAgentRunRequest = {}): Promise<{
  run: AgentRunLog;
  capsules: AdminNewsCapsule[];
}> {
  const state = getAgentsState();
  const config = state.caConfig;
  const targetDate = request.date || getTodayIstDate();
  const maxArticles = Math.min(15, Math.max(1, Number(request.maxArticles ?? config.maxArticlesPerRun) || 6));
  const autoPublish = typeof request.autoPublish === 'boolean' ? request.autoPublish : config.autoPublish;
  const customInstructions = (request.customInstructions ?? config.customInstructions).trim();

  const runId = `ca-run-${Date.now()}`;
  const startedAt = new Date().toISOString();
  const runLog: AgentRunLog = {
    id: runId,
    agentId: 'ca-agent',
    startedAt,
    status: 'running',
    summary: 'Fetching sources and initializing CA Agent...',
    itemsFetched: 0,
    itemsGenerated: 0,
    createdIds: [],
  };
  recordRunLog(runLog);

  try {
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey || apiKey === 'none') {
      throw new Error('GEMINI_API_KEY is not configured in .env. Please add a valid Gemini API key to run the CA Agent.');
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
      const selectedSources = config.sources.filter((s) =>
        request.sourceIds && request.sourceIds.length > 0 ? request.sourceIds.includes(s.id) : s.enabled
      );
      if (selectedSources.length === 0) {
        throw new Error('No CA sources are enabled. Enable at least one source or paste manual text.');
      }

      const feedResults = await Promise.all(selectedSources.map(fetchSourceFeed));
      rawItems = feedResults.flat();

      if (rawItems.length === 0) {
        throw new Error(
          'Could not fetch articles from the selected RSS/PIB feeds (network blocked or feeds timed out). You can still paste PIB/Newspaper text in Manual Digest mode.'
        );
      }
    }

    runLog.itemsFetched = rawItems.length;

    const existingTitles = new Set(
      (db.get().currentAffairs || [])
        .filter((c) => c.date === targetDate)
        .map((c) => c.title.toLowerCase().trim())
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

    const prompt = `You are the Notutorr CA Agent — an expert UPSC Civil Services Examination (CSE) Current Affairs Editor.
Target Date: ${targetDate}
Maximum Capsules to Generate: ${maxArticles}

Editorial Instructions:
${customInstructions || 'Focus on high-yield UPSC Prelims & Mains relevance.'}

Already existing titles for ${targetDate} (do NOT duplicate these):
${Array.from(existingTitles).join('\n') || 'None'}

Input News / PIB Items:
${JSON.stringify(feedPayload, null, 2)}

Task:
1. Select up to ${maxArticles} distinct, highest-yield UPSC topics from the input items (deduplicate overlapping stories).
2. For each selected topic, generate a complete, accurate UPSC Current Affairs capsule as a JSON array of objects with this exact structure:
[
  {
    "title": "Clear UPSC-oriented headline",
    "gsPaper": "GS-1" | "GS-2" | "GS-3" | "GS-4",
    "subject": "One of: Polity & Governance, International Relations (IR), Indian Economy & Development, Environment, Ecology & Climate, Science & Technology, Internal Security & Defence, Indian Heritage, Art & Culture, Modern Indian History, Geography & Disaster Management, Social Justice & Welfare, Ethics, Integrity & Aptitude",
    "source": "Exact source name (e.g., PIB (Press Information Bureau), The Hindu, The Indian Express, PRS Legislative Research)",
    "sourceUrl": "Original link from input if available, else empty string",
    "tags": ["tag1", "tag2", "tag3"],
    "summary": "120-180 word crisp UPSC summary covering What, Why, and Key Provisions/Data.",
    "editorialAnalysis": "150-220 word Mains-oriented analysis covering Prelims/Mains linkage, challenges, constitutional/policy significance, and way forward.",
    "keyFacts": ["Fact 1", "Fact 2", "Fact 3", "Fact 4"],
    "prelimsMcq": {
      "question": "UPSC Prelims style statement-based question",
      "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
      "correctAnswer": "A",
      "explanation": "Clear explanation referencing facts from the news."
    },
    "mainsPracticeQuestion": {
      "question": "UPSC Mains analytical question",
      "marks": 15,
      "wordLimit": 250,
      "modelFramework": "Intro -> Body points -> Way Forward"
    }
  }
]
Return ONLY valid JSON array. Do not include markdown fences.`;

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
      throw new Error('CA Agent returned no structured capsules from the input items.');
    }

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
          isPublished: autoPublish,
          createdAt: nowIso,
        };
        draft.currentAffairs.unshift(capsule);
        createdCapsules.push(capsule);
      }
    });

    const finishedRun: AgentRunLog = {
      ...runLog,
      finishedAt: new Date().toISOString(),
      status: 'completed',
      summary: `Generated ${createdCapsules.length} UPSC Current Affairs capsule(s) for ${targetDate} (${autoPublish ? 'Published' : 'Saved as Drafts'}).`,
      itemsGenerated: createdCapsules.length,
      createdIds: createdCapsules.map((c) => c.id),
    };
    recordRunLog(finishedRun);

    return { run: finishedRun, capsules: createdCapsules };
  } catch (err: any) {
    const failedRun: AgentRunLog = {
      ...runLog,
      finishedAt: new Date().toISOString(),
      status: 'failed',
      summary: err?.message || 'CA Agent run failed',
      error: err?.message || String(err),
    };
    recordRunLog(failedRun);
    throw err;
  }
}

let schedulerTimer: NodeJS.Timeout | null = null;
let lastScheduledDateRun = '';

export function startCaAgentScheduler() {
  if (schedulerTimer) return;
  schedulerTimer = setInterval(async () => {
    try {
      const { caConfig } = getAgentsState();
      if (!caConfig.enabled || !caConfig.scheduleEnabled) return;

      const now = new Date();
      const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
      const todayStr = ist.toISOString().slice(0, 10);
      const currentHm = ist.toISOString().slice(11, 16);

      if (lastScheduledDateRun === todayStr) return;
      if (currentHm >= caConfig.scheduleTimeIst) {
        lastScheduledDateRun = todayStr;
        console.log(`[CA Agent] Running scheduled daily digest for ${todayStr} (${caConfig.scheduleTimeIst} IST)...`);
        await runCaAgent({ date: todayStr });
      }
    } catch (err: any) {
      console.error('[CA Agent] Scheduled run failed:', err?.message || err);
    }
  }, 60 * 1000);
}
