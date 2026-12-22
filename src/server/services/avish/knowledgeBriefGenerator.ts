import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';
import type {
  AcademicBrief,
  AcademicSectionContent,
  AcademicSectionKey,
  DataStatisticItem,
  KnowledgeAdminConfig,
  PrelimsMcqItem,
  RecentDevelopmentItem,
  RelatedTopicItem,
  SourceReferenceItem,
  SyllabusMappingItem,
  TopicClassificationResult,
} from '../../../types/knowledgeEngine';
import type { AiSystemSettings } from '../../../types/aiManagement';
import {
  buildDomainAdaptiveInstructions,
  classifyKnowledgeTopic,
} from './knowledgeClassifier';
import {
  categorizeSourceUrl,
  ParallelResearchBundle,
  runParallelKnowledgeResearch,
} from './knowledgeResearcher';
import { knowledgeEngineStore, slugifyTopic } from './knowledgeEngineStore';
import { extractCitationsFromGroundingMetadata } from './researchEngine';

const SECTION_NAV_GROUP: Record<
  AcademicSectionKey,
  AcademicSectionContent['navGroup']
> = {
  conceptual_intro: 'Overview',
  background_evolution: 'Overview',
  fundamentals: 'Fundamentals',
  detailed_explanation: 'Detailed Explanation',
  structure_mechanism: 'Detailed Explanation',
  india_connection: 'India Connection',
  international_context: 'India Connection',
  recent_developments: 'Current Affairs',
  data_reports: 'Data and Reports',
  policies_initiatives: 'Data and Reports',
  challenges_analysis: 'Challenges',
  way_forward: 'Challenges',
  syllabus_integration: 'UPSC Relevance',
  prelims_relevance: 'UPSC Relevance',
  mains_relevance: 'UPSC Relevance',
  previous_year_questions: 'PYQs',
  related_topics: 'Related Topics',
  references: 'References',
};

function safeParseJson<T>(rawText: string): T | null {
  const tryParse = (candidate: string): T | null => {
    try {
      return JSON.parse(candidate) as T;
    } catch {
      try {
        return JSON.parse(candidate.replace(/\\(?![\\"\/bfnrtu])/g, '\\\\')) as T;
      } catch {
        return null;
      }
    }
  };
  const direct = tryParse(rawText);
  if (direct) return direct;
  const start = rawText.indexOf('{');
  const end = rawText.lastIndexOf('}');
  if (start !== -1 && end > start) {
    return tryParse(rawText.slice(start, end + 1));
  }
  return null;
}

async function runGroundedCurrentResearch(params: {
  genAI: GoogleGenAI;
  topic: string;
  modelName: string;
  windowMonths: number;
  adminConfig: KnowledgeAdminConfig;
  abortSignal?: AbortSignal;
}): Promise<{
  groundedNotes: string;
  groundedRefs: SourceReferenceItem[];
}> {
  const { genAI, topic, modelName, windowMonths, adminConfig, abortSignal } = params;
  if (abortSignal?.aborted) throw new Error('Cancelled');

  const today = new Date();
  const cutoff = new Date(today);
  cutoff.setMonth(cutoff.getMonth() - windowMonths);
  const windowStr = `${cutoff.toISOString().slice(0, 10)} to ${today.toISOString().slice(0, 10)}`;

  const prompt = `Conduct a factual UPSC research lookup on "${topic}".
Focus specifically on:
1. Verified developments in the rolling window ${windowStr} (latest ${windowMonths} months) involving official government portals (PIB, MEA, India Code, SC), UN/World Bank/IMF/IPCC/IMD, or reputed press (The Hindu, Indian Express).
2. Exact statistics, percentages, rankings, or targets with exact reference year and publishing agency.
3. India's official position, policy, or initiatives related to "${topic}".

Keep notes crisp and strictly factual. Never invent dates, URLs, or figures.`;

  const models = Array.from(
    new Set([
      modelName && !modelName.startsWith('gemini-2.5') ? modelName : '',
      'gemini-3.5-flash-lite',
      'gemini-3.5-flash',
      'gemini-3.8-flash',
    ].filter(Boolean))
  );
  for (const m of models) {
    if (abortSignal?.aborted) throw new Error('Cancelled');
    try {
      const resp = await Promise.race([
        genAI.models.generateContent({
          model: m,
          contents: prompt,
          config: {
            tools: [{ googleSearch: {} }],
            temperature: 0.2,
            maxOutputTokens: 1600,
          },
        }),
        new Promise<never>((_, rej) => setTimeout(() => rej(new Error('Research timeout')), 15000)),
      ]);
      const notes = resp?.text?.trim() || '';
      const groundingMeta = (resp as any)?.candidates?.[0]?.groundingMetadata;
      const rawCitations = groundingMeta ? extractCitationsFromGroundingMetadata(groundingMeta) : [];
      const groundedRefs: SourceReferenceItem[] = [];
      for (const c of rawCitations) {
        const categorized = categorizeSourceUrl(c.url, c.title, adminConfig);
        if (categorized) groundedRefs.push(categorized);
      }
      return { groundedNotes: notes, groundedRefs };
    } catch {
      // try fallback model
    }
  }
  return { groundedNotes: '', groundedRefs: [] };
}

interface GeneratedStructuredPayload {
  subtitle?: string;
  associatedConcepts?: string[];
  sections?: Record<string, string>;
  recentDevelopments?: RecentDevelopmentItem[];
  statistics?: DataStatisticItem[];
  prelimsFacts?: string[];
  prelimsTraps?: string[];
  prelimsMcqs?: PrelimsMcqItem[];
  mainsFramework?: {
    relevantPaper?: string;
    possibleThemes?: string[];
    dimensions?: string[];
    introFramework?: string;
    bodyFramework?: string;
    conclusionFramework?: string;
  };
  syllabusMappings?: SyllabusMappingItem[];
  relatedTopics?: RelatedTopicItem[];
}

function buildFallbackBrief(params: {
  topic: string;
  classification: TopicClassificationResult;
  research: ParallelResearchBundle;
  adminConfig: KnowledgeAdminConfig;
  lastCheckedDate: string;
  reason: string;
}): AcademicBrief {
  const { topic, classification, research, adminConfig, lastCheckedDate, reason } = params;
  const wikiText =
    research.wikiSummary?.extract ||
    `${topic} is a key academic topic relevant to ${classification.categories.join(', ')} (${classification.gsPapers.join(', ')}).`;

  const enabledSections = adminConfig.sections.filter((s) => s.enabled).sort((a, b) => a.order - b.order);
  const sectionBodyByKey: Partial<Record<AcademicSectionKey, string>> = {
    conceptual_intro: `**Definition & Overview**\n\n${wikiText}`,
    background_evolution: `This topic connects to **${classification.categories.join(', ')}** in the UPSC Civil Services curriculum.`,
    fundamentals: `- **Primary Domain:** ${classification.primaryDomain.replace('_', ' ')}\n- **Relevant Papers:** ${classification.gsPapers.join(', ')}`,
    detailed_explanation: `Live AI synthesis is temporarily paused (${reason}). Please verify live API key or retry in a moment for the complete multi-point breakdown.`,
    india_connection: research.internalCurrentAffairs.length
      ? research.internalCurrentAffairs.map((c) => `- **${c.title}** (${c.date}): ${c.summary}`).join('\n')
      : `India's policy and constitutional framework related to ${topic} should be reviewed via PIB and official Ministry releases.`,
    recent_developments: research.internalCurrentAffairs.length
      ? research.internalCurrentAffairs.map((c) => `- **${c.date} — ${c.title}** (${c.source}): ${c.summary}`).join('\n')
      : `Live 24-month development retrieval requires active AI backend connectivity.`,
    previous_year_questions: research.matchedPyqs.length
      ? research.matchedPyqs.map((q) => `- **${q.year} (${q.examType} · ${q.paper}):** ${q.questionText}`).join('\n')
      : `No exact verified UPSC PYQs matched "${topic}" in the local database yet.`,
  };

  const sections: AcademicSectionContent[] = enabledSections
    .filter((rule) => sectionBodyByKey[rule.key])
    .map((rule) => ({
      key: rule.key,
      order: rule.order,
      title: rule.label,
      navGroup: SECTION_NAV_GROUP[rule.key],
      markdown: String(sectionBodyByKey[rule.key] || ''),
    }));

  return {
    id: `brief-${crypto.randomUUID()}`,
    slug: classification.slug || slugifyTopic(topic),
    topic,
    subtitle: research.wikiSummary?.description || `${classification.categories.slice(0, 2).join(' · ')}`,
    classification,
    sections,
    recentDevelopments: research.internalCurrentAffairs.map((c) => ({
      eventDate: c.date,
      publicationDate: c.date,
      headline: c.title,
      summary: c.summary,
      detailedExplanation: c.editorialAnalysis || c.summary,
      entitiesInvolved: ['India'],
      indiaPosition: c.editorialAnalysis || 'Tracked in Notutorr Current Affairs archive.',
      significance: `${c.gsPaper} · ${c.subject}`,
      upscRelevance: `${c.gsPaper} — ${c.subject}`,
      statusTag: 'Confirmed Event',
      sourceUrl: c.sourceUrl,
      sourceName: c.source,
    })),
    statistics: [],
    prelimsFacts: [],
    prelimsTraps: [],
    prelimsMcqs: [],
    mainsFramework: {
      relevantPaper: classification.gsPapers[0] || 'GS-II',
      possibleThemes: [`Examine the significance and challenges of ${topic} in the Indian context.`],
      dimensions: ['Conceptual & Institutional', 'India Policy Perspective', 'Challenges & Way Forward'],
      introFramework: `Define ${topic} accurately with its core constitutional, scientific, or institutional anchor.`,
      bodyFramework: `Explain core mechanisms, verified data points, and contemporary developments.`,
      conclusionFramework: `Conclude with balanced, evidence-based policy or structural recommendations.`,
    },
    syllabusMappings: classification.gsPapers.map((paper) => ({
      paper,
      syllabusTheme: classification.categories.join(', '),
      connection: `Directly relevant to ${paper} preparation.`,
    })),
    pyqs: research.matchedPyqs,
    images: research.images,
    relatedTopics: classification.categories.slice(0, 4).map((cat) => ({
      title: cat,
      category: cat,
      reason: `Broader syllabus theme for ${topic}`,
    })),
    references: research.baseReferences,
    lastCheckedDate,
    liveResearchUsed: false,
    verificationNotice: `Verified reference digest shown (${reason}). Live web synthesis was not completed.`,
    version: 1,
    cached: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export async function generateAcademicBrief(params: {
  query: string;
  apiKey: string;
  adminConfig: KnowledgeAdminConfig;
  aiSystemSettings: AiSystemSettings;
  forceRefresh?: boolean;
  onStage?: (step: number, label: string) => void;
  abortSignal?: AbortSignal;
}): Promise<AcademicBrief> {
  const {
    query,
    apiKey,
    adminConfig,
    aiSystemSettings,
    forceRefresh = false,
    onStage,
    abortSignal,
  } = params;

  const cleanTopic = String(query || '').trim().slice(0, 220);
  const slug = slugifyTopic(cleanTopic);
  const lastCheckedDate = new Date().toISOString().slice(0, 10);

  // Stage 1: Understanding topic & cache lookup
  onStage?.(1, 'Understanding topic');
  if (abortSignal?.aborted) throw new Error('Cancelled');

  if (!forceRefresh) {
    const cached = await knowledgeEngineStore.getCachedBriefBySlug(slug, adminConfig.cacheTtlHours);
    if (cached) {
      onStage?.(6, 'Preparing academic brief');
      return cached;
    }
  }

  // Stage 2: Mapping UPSC syllabus (20-category classification)
  onStage?.(2, 'Mapping UPSC syllabus');
  const classification = classifyKnowledgeTopic(cleanTopic);
  if (abortSignal?.aborted) throw new Error('Cancelled');

  // Stage 3: Researching academic sources & DB archives
  onStage?.(3, 'Researching academic sources');
  const research = await runParallelKnowledgeResearch({
    query: cleanTopic,
    primaryDomain: classification.primaryDomain,
    adminConfig,
  });
  if (abortSignal?.aborted) throw new Error('Cancelled');

  if (!apiKey) {
    const fallback = buildFallbackBrief({
      topic: cleanTopic,
      classification,
      research,
      adminConfig,
      lastCheckedDate,
      reason: 'Gemini API key is not configured on the server',
    });
    return knowledgeEngineStore.saveAcademicBrief(fallback);
  }

  const genAI = new GoogleGenAI({ apiKey });

  // Stage 4: Retrieving recent developments (Google Search Grounding)
  onStage?.(4, 'Retrieving recent developments');
  let groundedNotes = '';
  let groundedRefs: SourceReferenceItem[] = [];
  if (adminConfig.researchProvider === 'gemini_grounding_and_wiki') {
    const grounded = await runGroundedCurrentResearch({
      genAI,
      topic: cleanTopic,
      modelName: aiSystemSettings.modelConfiguration.modelName || 'gemini-2.5-flash',
      windowMonths: adminConfig.currentAffairsWindowMonths,
      adminConfig,
      abortSignal,
    });
    groundedNotes = grounded.groundedNotes;
    groundedRefs = grounded.groundedRefs;
  }

  // Stage 5: Collecting images and data & deduplicating trusted sources
  onStage?.(5, 'Collecting images and data');
  const combinedRefsMap = new Map<string, SourceReferenceItem>();
  for (const r of [...groundedRefs, ...research.baseReferences]) {
    if (!combinedRefsMap.has(r.url)) combinedRefsMap.set(r.url, r);
  }
  const combinedReferences = Array.from(combinedRefsMap.values()).sort(
    (a, b) => a.priorityTier - b.priorityTier
  );

  // Stage 6: Preparing complete structured Academic Brief
  onStage?.(6, 'Preparing academic brief');
  if (abortSignal?.aborted) throw new Error('Cancelled');

  const enabledSections = adminConfig.sections
    .filter((s) => s.enabled)
    .sort((a, b) => a.order - b.order);

  const adaptiveInstruction = buildDomainAdaptiveInstructions(
    classification.primaryDomain,
    classification.categories
  );

  const sectionSpecText = enabledSections
    .filter((s) => s.key !== 'previous_year_questions' && s.key !== 'references')
    .map((s) => `- "${s.key}" (${s.label}): ${s.customInstruction}`)
    .join('\n');

  const sysPrompt = `You are NOTUTORR AI, India's premier UPSC Civil Services Knowledge & Research Encyclopedia Engine.
Generate an authoritative, crystal-clear, fact-checked academic research brief for topic: "${cleanTopic}".
Today's date is ${lastCheckedDate}. Rolling current-affairs window: last ${adminConfig.currentAffairsWindowMonths} months.

CLASSIFIED UPSC CATEGORIES: ${classification.categories.join(', ')}
PRIMARY DOMAIN TEMPLATE: ${classification.primaryDomain}
ADMIN MASTER PROMPT: ${aiSystemSettings.systemPrompt}

${adaptiveInstruction}

QUALITY CONTROL & HONESTY RULES:
1. Accuracy over filler length. Clear academic prose without fluff or repetitive phrasing.
2. NEVER invent statistics, recent news dates, government schemes, Constitutional Articles, Supreme Court rulings, or source URLs. Only cite URLs from the PROVIDED VERIFIED RESEARCH SOURCES below or leave sourceUrl empty if unverified.
3. For Recent Developments, separate eventDate vs publicationDate and tag statusTag strictly as one of: "Confirmed Event" | "Announcement" | "Proposal" | "Ongoing Negotiation" | "Future Target".
4. Never present old statistics as current; state exact referenceYear & organization for every statistic.
5. Never invent UPSC PYQs — verified PYQs come from Notutorr's database separately; you may leave PYQs out of JSON.
6. Use crisp high-density academic bullets/tables (110–210 words per section) so the entire JSON object fits comfortably under 8,000 tokens without truncation. Use clean Unicode notation (CO₂, sp³, 1s² 2s² 2p², ¹²C, →, ≈) instead of raw LaTeX backslashes inside JSON strings.

${research.wikiSummary ? `ENCYCLOPAEDIC BACKGROUND SUMMARY (${research.wikiSummary.url}):\n${research.wikiSummary.extract}\n` : ''}
${groundedNotes ? `LIVE WEB RESEARCH FINDINGS (Latest ${adminConfig.currentAffairsWindowMonths} Months):\n${groundedNotes}\n` : ''}
${
  research.internalCurrentAffairs.length > 0
    ? `INTERNAL VERIFIED CURRENT AFFAIRS:\n${research.internalCurrentAffairs
        .map((c) => `- ${c.date} | ${c.title} (${c.source}): ${c.summary}`)
        .join('\n')}\n`
    : ''
}
${
  combinedReferences.length > 0
    ? `PROVIDED VERIFIED SOURCE URLS:\n${combinedReferences
        .slice(0, 12)
        .map((r) => `- [${r.title}](${r.url}) [${r.category}]`)
        .join('\n')}\n`
    : ''
}

Return VALID JSON ONLY matching this exact TypeScript shape:
{
  "subtitle": "Crisp 8-14 word UPSC academic summary subtitle",
  "associatedConcepts": ["concept1", "concept2", "concept3", "concept4"],
  "sections": {
    // Include Markdown string for each enabled section key listed below:
${sectionSpecText}
  },
  "recentDevelopments": [
    {
      "eventDate": "YYYY-MM-DD or Month YYYY",
      "publicationDate": "YYYY-MM-DD or Month YYYY",
      "headline": "...",
      "summary": "...",
      "background": "...",
      "detailedExplanation": "...",
      "entitiesInvolved": ["India", "..."],
      "indiaPosition": "...",
      "significance": "...",
      "upscRelevance": "GS Paper & theme",
      "statusTag": "Confirmed Event",
      "sourceUrl": "verified URL from list above or empty string",
      "sourceName": "Organisation / Newspaper"
    }
  ],
  "statistics": [
    {
      "metric": "...",
      "value": "...",
      "unit": "...",
      "referenceYear": "YYYY",
      "organization": "...",
      "sourceUrl": "verified URL or empty string"
    }
  ],
  "prelimsFacts": ["Fact 1...", "Fact 2..."],
  "prelimsTraps": ["Trap 1...", "Trap 2..."],
  "prelimsMcqs": [
    {
      "question": "Statement-based UPSC Prelims style question...",
      "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
      "correctAnswer": "A",
      "explanation": "Concise verification of each statement..."
    }
  ],
  "mainsFramework": {
    "relevantPaper": "GS-II / GS-III / etc.",
    "possibleThemes": ["Theme 1...", "Theme 2..."],
    "dimensions": ["Constitutional/Legal", "Economic", "Geopolitical/Social"],
    "introFramework": "...",
    "bodyFramework": "...",
    "conclusionFramework": "..."
  },
  "syllabusMappings": [
    { "paper": "GS-I / GS-II / GS-III / GS-IV / Geography Optional", "syllabusTheme": "...", "connection": "..." }
  ],
  "relatedTopics": [
    { "title": "Related UPSC Topic", "category": "One of the 20 categories", "reason": "Why it connects" }
  ]
}`;

  const models = Array.from(
    new Set([
      aiSystemSettings.modelConfiguration.modelName &&
      !aiSystemSettings.modelConfiguration.modelName.startsWith('gemini-2.5')
        ? aiSystemSettings.modelConfiguration.modelName
        : '',
      'gemini-3.5-flash-lite',
      'gemini-3.5-flash',
      'gemini-3.8-flash',
      aiSystemSettings.modelConfiguration.fallbackModel &&
      !aiSystemSettings.modelConfiguration.fallbackModel.startsWith('gemini-2.5')
        ? aiSystemSettings.modelConfiguration.fallbackModel
        : '',
    ].filter(Boolean))
  );

  let parsed: GeneratedStructuredPayload | null = null;
  let lastErr: any = null;

  for (const model of models) {
    if (abortSignal?.aborted) throw new Error('Cancelled');
    try {
      const resp = await Promise.race([
        genAI.models.generateContent({
          model,
          contents: sysPrompt,
          config: {
            responseMimeType: 'application/json',
            temperature: Math.min(0.4, aiSystemSettings.modelConfiguration.temperature ?? 0.25),
            maxOutputTokens: Math.max(8192, adminConfig.maxBriefOutputTokens || 8192),
          },
        }),
        new Promise<never>((_, rej) => setTimeout(() => rej(new Error('Brief generation timeout')), 28000)),
      ]);
      const rawJson = resp?.text?.trim() || '';
      parsed = safeParseJson<GeneratedStructuredPayload>(rawJson);
      if (parsed?.sections && Object.keys(parsed.sections).length > 0) break;
    } catch (err) {
      lastErr = err;
    }
  }

  if (!parsed || !parsed.sections) {
    const fallback = buildFallbackBrief({
      topic: cleanTopic,
      classification,
      research,
      adminConfig,
      lastCheckedDate,
      reason: lastErr?.message || 'Structured synthesis failed',
    });
    // Do not cache transient API failures so subsequent searches run live synthesis cleanly
    return fallback;
  }

  // Build ordered enabled sections cleanly
  const sections: AcademicSectionContent[] = [];
  for (const rule of enabledSections) {
    if (rule.key === 'previous_year_questions') {
      const pyqMd =
        research.matchedPyqs.length > 0
          ? research.matchedPyqs
              .map(
                (q, idx) =>
                  `**${idx + 1}. UPSC ${q.year} (${q.examType} · ${q.paper})**\n\n${q.questionText}\n\n*Approach / Key:* ${q.answerOrApproach}`
              )
              .join('\n\n---\n\n')
          : `No verified UPSC Previous-Year Questions matching **${cleanTopic}** were found in the local archive. Visit the **PYQs** module to browse or upload official year-wise questions without invented dates.`;
      sections.push({
        key: rule.key,
        order: rule.order,
        title: rule.label,
        navGroup: SECTION_NAV_GROUP[rule.key],
        markdown: pyqMd,
      });
      continue;
    }

    if (rule.key === 'references') {
      const refMd =
        combinedReferences.length > 0
          ? combinedReferences
              .map(
                (r, idx) =>
                  `${idx + 1}. **[${r.category}]** [${r.title}](${r.url}) (${r.domain}${
                    r.publicationDate ? ` · ${r.publicationDate}` : ''
                  })`
              )
              .join('\n')
          : 'Core synthesis drawn from NCERT academic baseline and UPSC standard curriculum.';
      sections.push({
        key: rule.key,
        order: rule.order,
        title: rule.label,
        navGroup: SECTION_NAV_GROUP[rule.key],
        markdown: refMd,
      });
      continue;
    }

    const md = String(parsed.sections?.[rule.key] || '').trim();
    if (md) {
      sections.push({
        key: rule.key,
        order: rule.order,
        title: rule.label,
        navGroup: SECTION_NAV_GROUP[rule.key],
        markdown: md,
      });
    }
  }

  const finalBrief: AcademicBrief = {
    id: `brief-${crypto.randomUUID()}`,
    slug,
    topic: cleanTopic,
    subtitle: parsed.subtitle || research.wikiSummary?.description || classification.categories.join(' · '),
    classification: {
      ...classification,
      associatedConcepts: Array.isArray(parsed.associatedConcepts) ? parsed.associatedConcepts.slice(0, 8) : [],
    },
    sections,
    recentDevelopments: Array.isArray(parsed.recentDevelopments) ? parsed.recentDevelopments.slice(0, 6) : [],
    statistics: Array.isArray(parsed.statistics) ? parsed.statistics.slice(0, 10) : [],
    prelimsFacts: Array.isArray(parsed.prelimsFacts) ? parsed.prelimsFacts.slice(0, 10) : [],
    prelimsTraps: Array.isArray(parsed.prelimsTraps) ? parsed.prelimsTraps.slice(0, 8) : [],
    prelimsMcqs: Array.isArray(parsed.prelimsMcqs) ? parsed.prelimsMcqs.slice(0, 5) : [],
    mainsFramework: {
      relevantPaper: parsed.mainsFramework?.relevantPaper || classification.gsPapers[0] || 'GS-II',
      possibleThemes: parsed.mainsFramework?.possibleThemes || [],
      dimensions: parsed.mainsFramework?.dimensions || [],
      introFramework: parsed.mainsFramework?.introFramework || '',
      bodyFramework: parsed.mainsFramework?.bodyFramework || '',
      conclusionFramework: parsed.mainsFramework?.conclusionFramework || '',
    },
    syllabusMappings: Array.isArray(parsed.syllabusMappings) && parsed.syllabusMappings.length > 0
      ? parsed.syllabusMappings
      : classification.gsPapers.map((paper) => ({
          paper,
          syllabusTheme: classification.categories.join(', '),
          connection: `Core topic under ${paper}.`,
        })),
    pyqs: research.matchedPyqs,
    images: research.images,
    relatedTopics: Array.isArray(parsed.relatedTopics) ? parsed.relatedTopics.slice(0, 9) : [],
    references: combinedReferences,
    lastCheckedDate,
    liveResearchUsed: Boolean(groundedNotes || research.wikiSummary),
    version: 1,
    cached: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return knowledgeEngineStore.saveAcademicBrief(finalBrief);
}

export async function answerBriefFollowUp(params: {
  topic: string;
  briefSummary: string;
  question: string;
  history: Array<{ sender: 'user' | 'ai'; text: string }>;
  apiKey: string;
  aiSystemSettings: AiSystemSettings;
}): Promise<{ answer: string; sources: Array<{ title: string; url: string; domain: string }> }> {
  const { topic, briefSummary, question, history, apiKey, aiSystemSettings } = params;

  if (!apiKey) {
    return {
      answer: `Follow-up live synthesis for **${topic}** requires an active backend API key. Review the structured sections above for core facts, India connection, and syllabus relevance.`,
      sources: [],
    };
  }

  const recentTurns = history
    .slice(-6)
    .map((m) => `${m.sender === 'user' ? 'Aspirant' : 'Notutorr AI'}: ${String(m.text || '').slice(0, 800)}`)
    .join('\n');

  const prompt = `You are NOTUTORR AI, helping a UPSC aspirant who is currently reading the academic brief on "${topic}".
Answer ONLY their specific follow-up question clearly and concisely without regenerating the entire brief. Cite genuine facts cleanly and admit uncertainty if data is unverified.

EXHIBITED ACADEMIC BRIEF SUMMARY:
${briefSummary.slice(0, 3500)}

${recentTurns ? `PREVIOUS FOLLOW-UP TURNS:\n${recentTurns}\n` : ''}
FOLLOW-UP QUESTION:
"${question}"`;

  const genAI = new GoogleGenAI({ apiKey });
  const preferred = aiSystemSettings.modelConfiguration.modelName;
  const model =
    preferred && !preferred.startsWith('gemini-2.5') ? preferred : 'gemini-3.5-flash-lite';
  try {
    const resp = await genAI.models.generateContent({
      model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: aiSystemSettings.modelConfiguration.temperature ?? 0.3,
        maxOutputTokens: Math.min(2048, aiSystemSettings.modelConfiguration.maxOutputTokens || 1500),
      },
    });
    const meta = (resp as any)?.candidates?.[0]?.groundingMetadata;
    const citations = meta ? extractCitationsFromGroundingMetadata(meta) : [];
    return {
      answer: resp?.text?.trim() || 'Unable to generate follow-up response.',
      sources: citations.map((c) => ({ title: c.title, url: c.url, domain: c.domain })),
    };
  } catch {
    const fallback = await genAI.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: { temperature: 0.3, maxOutputTokens: 1500 },
    });
    return {
      answer: fallback?.text?.trim() || 'Unable to generate follow-up response.',
      sources: [],
    };
  }
}
