import crypto from 'crypto';
import { db } from '../../database/db';
import { getPool, isPostgresEnabled } from '../../database/pgAdapter';
import type {
  KnowledgeAdminConfig,
  SourceCategory,
  SourceReferenceItem,
  TopicImageItem,
  VerifiedPyqItem,
} from '../../../types/knowledgeEngine';

export interface WikipediaSummary {
  title: string;
  extract: string;
  url: string;
  description?: string;
}

export interface InternalCurrentAffairMatch {
  title: string;
  date: string;
  gsPaper: string;
  subject: string;
  source: string;
  summary: string;
  editorialAnalysis: string;
  sourceUrl?: string;
}

export interface ParallelResearchBundle {
  wikiSummary: WikipediaSummary | null;
  images: TopicImageItem[];
  internalCurrentAffairs: InternalCurrentAffairMatch[];
  matchedPyqs: VerifiedPyqItem[];
  baseReferences: SourceReferenceItem[];
}

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return '';
  }
}

export function categorizeSourceUrl(
  url: string,
  title: string,
  config: KnowledgeAdminConfig
): SourceReferenceItem | null {
  if (!url || !url.startsWith('http')) return null;
  const domain = extractDomain(url);
  if (!domain) return null;

  if (config.blockedDomains.some((b) => domain === b || domain.endsWith(`.${b}`))) {
    return null;
  }

  const matchedRule = config.trustedSources.find(
    (rule) => rule.enabled && (domain === rule.domain || domain.endsWith(`.${rule.domain}`))
  );

  if (matchedRule) {
    return {
      id: `ref-${crypto.randomUUID().slice(0, 8)}`,
      title: title || matchedRule.name,
      url,
      domain,
      category: matchedRule.category,
      priorityTier: matchedRule.priorityTier,
      verified: true,
    };
  }

  // Fallback heuristics for legitimate gov.in, nic.in, org, ac.in, edu domains
  let category: SourceCategory = 'Reports and Documents';
  let priorityTier: 1 | 2 | 3 | 4 = 2;

  if (domain.endsWith('.gov.in') || domain.endsWith('.nic.in') || domain.endsWith('.gov')) {
    category = 'Official Government Sources';
    priorityTier = 1;
  } else if (domain.endsWith('.un.org') || domain.includes('oecd.org') || domain.includes('iaea.org')) {
    category = 'International Organisations';
    priorityTier = 1;
  } else if (domain.endsWith('.edu') || domain.endsWith('.ac.in') || domain.includes('sciencedirect') || domain.includes('springer')) {
    category = 'Research Publications';
    priorityTier = 2;
  } else if (domain.includes('wikipedia.org') || domain.includes('britannica.com')) {
    category = 'Encyclopaedia and Background References';
    priorityTier = 4;
  } else if (domain.includes('livemint') || domain.includes('business-standard') || domain.includes('theprint') || domain.includes('reuters')) {
    category = 'Reputed Newspapers';
    priorityTier = 3;
  }

  return {
    id: `ref-${crypto.randomUUID().slice(0, 8)}`,
    title: title || domain,
    url,
    domain,
    category,
    priorityTier,
    verified: priorityTier <= 3,
  };
}

async function fetchWikipediaSummary(query: string): Promise<WikipediaSummary | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      query
    )}&srlimit=1&format=json`;
    const searchRes = await fetch(searchUrl, {
      signal: controller.signal,
      headers: { 'User-Agent': 'NotutorrKnowledgeEngine/2.5 (https://www.notutorr.com)' },
    });
    if (!searchRes.ok) return null;
    const searchJson: any = await searchRes.json();
    const topTitle = searchJson?.query?.search?.[0]?.title;
    if (!topTitle) return null;

    const sumUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
      String(topTitle).replace(/\s+/g, '_')
    )}`;
    const sumRes = await fetch(sumUrl, {
      signal: controller.signal,
      headers: { 'User-Agent': 'NotutorrKnowledgeEngine/2.5 (https://www.notutorr.com)' },
    });
    if (!sumRes.ok) return null;
    const sumJson: any = await sumRes.json();
    if (!sumJson?.extract) return null;

    return {
      title: String(sumJson.title || topTitle),
      extract: String(sumJson.extract || '').slice(0, 1800),
      url: String(
        sumJson?.content_urls?.desktop?.page ||
          `https://en.wikipedia.org/wiki/${encodeURIComponent(String(topTitle).replace(/\s+/g, '_'))}`
      ),
      description: sumJson.description ? String(sumJson.description) : undefined,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

const VERIFIED_FREE_LICENSES = [
  /cc0/i,
  /cc-by/i,
  /cc by/i,
  /public domain/i,
  /\bpd\b/i,
  /pdm/i,
  /gfdl/i,
  /government open data/i,
];

function stripHtmlTags(raw?: string): string {
  return String(raw || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function fetchWikimediaCommonsImages(
  query: string,
  maxImages: number,
  domainHint: string
): Promise<TopicImageItem[]> {
  if (maxImages <= 0) return [];
  const meaningfulTokens = String(query || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(
      (t) =>
        t.length >= 3 &&
        ![
          'the',
          'and',
          'for',
          'with',
          'this',
          'that',
          'from',
          'what',
          'show',
          'give',
          'send',
          'image',
          'images',
          'picture',
          'pictures',
          'photo',
          'diagram',
          'map',
          'chart',
          'visual',
        ].includes(t)
    );
  if (meaningfulTokens.length === 0) return [];
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5500);
  try {
    const tunedQuery =
      domainHint === 'science'
        ? `${query} diagram OR structure`
        : domainHint === 'geography'
          ? `${query} map OR diagram`
          : query;

    const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
      tunedQuery
    )}&gsrlimit=${Math.min(12, maxImages * 4)}&prop=imageinfo&iiprop=url|extmetadata|mime|dimensions&iiurlwidth=960&format=json`;

    const res = await fetch(apiUrl, {
      signal: controller.signal,
      headers: { 'User-Agent': 'NotutorrKnowledgeEngine/2.5 (https://www.notutorr.com)' },
    });
    if (!res.ok) return [];
    const data: any = await res.json();
    const pages = Object.values(data?.query?.pages || {}) as any[];
    const items: TopicImageItem[] = [];

    for (const page of pages) {
      if (items.length >= maxImages) break;
      const info = page?.imageinfo?.[0];
      if (!info?.url) continue;

      const mime = String(info.mime || '').toLowerCase();
      if (!['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'].includes(mime)) continue;

      const width = Number(info.width || 0);
      const height = Number(info.height || 0);
      if (mime !== 'image/svg+xml' && (width < 320 || height < 180)) continue;

      const meta = info.extmetadata || {};
      const license = stripHtmlTags(meta.LicenseShortName?.value || '');
      const licenseUrl = stripHtmlTags(meta.LicenseUrl?.value || '');
      if (!license || !VERIFIED_FREE_LICENSES.some((rx) => rx.test(license))) {
        continue; // Enforce Phase 7: never assume copyrighted images are free to reuse
      }

      const rawTitle = String(page.title || '')
        .replace(/^File:/i, '')
        .replace(/\.[^.]+$/, '')
        .replace(/_/g, ' ');
      const rawCaption = stripHtmlTags(meta.ImageDescription?.value) || rawTitle;

      // Strict topical relevance check so generic Commons results (unrelated portraits/letters) are excluded
      const queryTokens = query
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((t) => t.length >= 4 && !['with', 'that', 'this', 'from', 'what', 'show', 'about', 'diagram', 'structure', 'image', 'picture', 'photo'].includes(t));
      if (queryTokens.length > 0) {
        const imageHay = `${rawTitle} ${rawCaption}`.toLowerCase();
        const matchesTopic = queryTokens.some((tok) => imageHay.includes(tok));
        if (!matchesTopic) continue;
      }
      const creator = stripHtmlTags(meta.Artist?.value) || 'Wikimedia Commons Contributor';
      const pageUrl =
        info.descriptionurl ||
        `https://commons.wikimedia.org/wiki/${encodeURIComponent(String(page.title || ''))}`;

      const imageUrl =
        mime === 'image/svg+xml' && info.thumburl ? String(info.thumburl) : String(info.thumburl || info.url);

      items.push({
        id: `img-${crypto.randomUUID().slice(0, 8)}`,
        url: String(info.url),
        thumbnailUrl: imageUrl,
        caption: rawCaption.slice(0, 220),
        category:
          domainHint === 'science'
            ? 'Scientific Diagram'
            : domainHint === 'geography'
              ? 'Geographic Map / Diagram'
              : 'Verified Educational Visual',
        creatorOrOrg: creator.slice(0, 120),
        sourcePageUrl: pageUrl,
        attribution: `${creator.slice(0, 80)} (${license}) via Wikimedia Commons`,
        license,
        licenseUrl: licenseUrl || undefined,
      });
    }

    return items;
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

async function queryInternalCurrentAffairs(
  query: string,
  windowMonths: number
): Promise<InternalCurrentAffairMatch[]> {
  const cutoffDate = new Date();
  cutoffDate.setMonth(cutoffDate.getMonth() - windowMonths);
  const cutoffIso = cutoffDate.toISOString().slice(0, 10);

  const tokens = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 4);
  if (tokens.length === 0) return [];

  const rows = ((db.get() as any)?.currentAffairs || []).filter(
    (c: any) => c.isPublished !== false && String(c.date || '') >= cutoffIso
  );

  return rows
    .filter((c: any) => {
      const hay = `${c.title} ${c.subject} ${c.summary} ${c.editorialAnalysis} ${(c.tags || []).join(' ')}`.toLowerCase();
      return tokens.some((tok) => hay.includes(tok));
    })
    .slice(0, 5)
    .map((c: any) => ({
      title: String(c.title || ''),
      date: String(c.date || ''),
      gsPaper: String(c.gsPaper || 'GS-2'),
      subject: String(c.subject || 'Current Affairs'),
      source: String(c.source || c.sourceWatermark?.newspaperName || 'Notutorr Archive'),
      summary: String(c.summary || ''),
      editorialAnalysis: String(c.editorialAnalysis || ''),
      sourceUrl: c.sourceWatermark?.sourceUrl || undefined,
    }));
}

async function queryInternalVerifiedPyqs(query: string): Promise<VerifiedPyqItem[]> {
  const tokens = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 4);
  if (tokens.length === 0) return [];

  const matches: VerifiedPyqItem[] = [];
  const legacyPyqs: any[] = (db.get() as any)?.pyqs || [];

  for (const p of legacyPyqs) {
    const qText = String(p.question || p.questionText || '');
    const hay = `${qText} ${p.subject || ''} ${p.topic || ''} ${p.paper || ''}`.toLowerCase();
    if (tokens.some((tok) => hay.includes(tok))) {
      matches.push({
        id: String(p.id || `pyq-${matches.length}`),
        year: Number(p.year || 2024),
        examType: String(p.category || '').toLowerCase().includes('mains') ? 'Mains' : 'Prelims',
        paper: String(p.paper || p.subject || 'General Studies'),
        questionText: qText,
        relevanceNote: `Matched from Notutorr PYQ archive (${p.topic || p.subject || 'UPSC'})`,
        answerOrApproach: String(p.explanation || p.modelAnswer || 'Review solution inside Notutorr PYQs module.'),
        verifiedSource: 'notutorr_db',
      });
    }
    if (matches.length >= 5) break;
  }

  if (isPostgresEnabled() && matches.length < 5) {
    try {
      const pRes = await getPool().query(
        `SELECT id, question_text, subject, topic, explanation_html, status
         FROM practice_prelims_questions
         WHERE status = 'published'
         LIMIT 120`
      );
      for (const row of pRes.rows) {
        const hay = `${row.question_text} ${row.subject} ${row.topic}`.toLowerCase();
        if (tokens.some((tok) => hay.includes(tok))) {
          matches.push({
            id: row.id,
            year: new Date().getFullYear(),
            examType: 'Prelims',
            paper: row.subject || 'Prelims GS',
            questionText: row.question_text,
            relevanceNote: `Matched from Notutorr Prelims Bank (${row.topic || row.subject})`,
            answerOrApproach: String(row.explanation_html || '').replace(/<[^>]+>/g, '').slice(0, 350),
            verifiedSource: 'notutorr_db',
          });
        }
        if (matches.length >= 6) break;
      }
    } catch {
      // practice tables optional
    }
  }

  return matches.slice(0, 6);
}

export async function runParallelKnowledgeResearch(params: {
  query: string;
  primaryDomain: string;
  adminConfig: KnowledgeAdminConfig;
}): Promise<ParallelResearchBundle> {
  const { query, primaryDomain, adminConfig } = params;

  const [wikiSummary, images, internalCurrentAffairs, matchedPyqs] = await Promise.all([
    adminConfig.researchProvider === 'internal_only' ? Promise.resolve(null) : fetchWikipediaSummary(query),
    adminConfig.enableImageRetrieval && adminConfig.imageProvider !== 'disabled'
      ? fetchWikimediaCommonsImages(query, adminConfig.maxImagesPerBrief, primaryDomain)
      : Promise.resolve([]),
    queryInternalCurrentAffairs(query, adminConfig.currentAffairsWindowMonths),
    queryInternalVerifiedPyqs(query),
  ]);

  const baseReferences: SourceReferenceItem[] = [];
  if (wikiSummary) {
    const ref = categorizeSourceUrl(wikiSummary.url, `Wikipedia: ${wikiSummary.title}`, adminConfig);
    if (ref) baseReferences.push(ref);
  }
  for (const ca of internalCurrentAffairs) {
    if (ca.sourceUrl) {
      const ref = categorizeSourceUrl(ca.sourceUrl, `${ca.source}: ${ca.title}`, adminConfig);
      if (ref) {
        ref.publicationDate = ca.date;
        baseReferences.push(ref);
      }
    }
  }

  return {
    wikiSummary,
    images,
    internalCurrentAffairs,
    matchedPyqs,
    baseReferences,
  };
}
