import { GoogleGenAI } from '@google/genai';
import { db } from '../../database/db';
import { getPool, isPostgresEnabled } from '../../database/pgAdapter';
import { extractCitationsFromGroundingMetadata } from '../avish/researchEngine';
import type {
  ProfessorGsPaper,
  ProfessorResearchCitation,
  ProfessorResearchDossier,
} from '../../../types/professorAgent';

const OFFICIAL_INDIAN_DOMAINS = [
  'upsc.gov.in',
  'pib.gov.in',
  'prsindia.org',
  'rbi.org.in',
  'niti.gov.in',
  'indiacode.nic.in',
  'egazette.gov.in',
  'sci.gov.in',
  'mospi.gov.in',
  'ncert.nic.in',
  'gov.in',
  'nic.in',
];

const MULTILATERAL_SCIENTIFIC_DOMAINS = [
  'ipcc.ch',
  'un.org',
  'unep.org',
  'unesco.org',
  'fao.org',
  'who.int',
  'worldbank.org',
  'imf.org',
  'wto.org',
  'iucn.org',
  'noaa.gov',
  'nasa.gov',
];

function classifyCitationTier(domain: string): ProfessorResearchCitation['tier'] {
  const d = domain.toLowerCase();
  if (OFFICIAL_INDIAN_DOMAINS.some((x) => d === x || d.endsWith(`.${x}`))) {
    return 'Official Indian Primary';
  }
  if (MULTILATERAL_SCIENTIFIC_DOMAINS.some((x) => d === x || d.endsWith(`.${x}`))) {
    return 'Multilateral & Scientific';
  }
  return 'Editorial & Reference';
}

function tokenizeTopic(topic: string, subject: string): string[] {
  const stop = new Set([
    'the', 'and', 'for', 'with', 'from', 'into', 'over', 'about', 'india', 'indian', 'upsc', 'notes', 'impact', 'impacts', 'role', 'overview',
  ]);
  return `${topic} ${subject}`
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 4 && !stop.has(t))
    .slice(0, 8);
}

async function collectInternalCurrentAffairs(
  tokens: string[],
): Promise<{
  matches: Array<{ title: string; date: string; gsPaper: string; source: string; summary: string; sourceUrl?: string }>;
}> {
  if (tokens.length === 0) return { matches: [] };
  const matches: Array<{ title: string; date: string; gsPaper: string; source: string; summary: string; sourceUrl?: string }> = [];

  try {
    const localCa = db.get().currentAffairs || [];
    for (const item of localCa.slice(0, 120)) {
      const hay = `${item.title} ${item.subject || ''} ${item.summary || ''} ${(item.tags || []).join(' ')}`.toLowerCase();
      const score = tokens.filter((t) => hay.includes(t)).length;
      if (score >= 1) {
        matches.push({
          title: item.title,
          date: item.date || '',
          gsPaper: item.gsPaper || 'GS',
          source: item.source || 'Notutorr Current Affairs',
          summary: String(item.summary || '').slice(0, 260),
          sourceUrl: item.sourceUrl,
        });
      }
      if (matches.length >= 4) break;
    }
  } catch {
    // local DB optional
  }

  if (isPostgresEnabled() && matches.length < 4) {
    try {
      const res = await getPool().query(
        `SELECT title, date, gs_paper, subject, source, summary, source_url
         FROM current_affairs
         ORDER BY date DESC NULLS LAST
         LIMIT 80`,
      );
      for (const r of res.rows) {
        const hay = `${r.title} ${r.subject || ''} ${r.summary || ''}`.toLowerCase();
        if (tokens.some((t) => hay.includes(t)) && !matches.some((m) => m.title === r.title)) {
          matches.push({
            title: String(r.title || ''),
            date: String(r.date || ''),
            gsPaper: String(r.gs_paper || 'GS'),
            source: String(r.source || 'Notutorr Current Affairs'),
            summary: String(r.summary || '').slice(0, 260),
            sourceUrl: r.source_url ? String(r.source_url) : undefined,
          });
        }
        if (matches.length >= 4) break;
      }
    } catch {
      // optional table
    }
  }

  return { matches: matches.slice(0, 4) };
}

async function collectInternalPyqs(
  tokens: string[],
): Promise<Array<{ year: number; examType: string; questionText: string }>> {
  if (tokens.length === 0) return [];
  const matches: Array<{ year: number; examType: string; questionText: string }> = [];

  try {
    const localPyqs: any[] = (db.get() as any).pyqs || [];
    for (const p of localPyqs.slice(0, 200)) {
      const qText = String(p.questionText || p.question || '').trim();
      if (!qText) continue;
      const hay = `${qText} ${p.subject || ''} ${p.topic || ''}`.toLowerCase();
      if (tokens.some((t) => hay.includes(t))) {
        matches.push({
          year: Number(p.year) || new Date().getFullYear(),
          examType: String(p.category || '').toLowerCase().includes('mains') ? 'Mains' : 'Prelims',
          questionText: qText.slice(0, 240),
        });
      }
      if (matches.length >= 4) break;
    }
  } catch {
    // optional
  }

  if (isPostgresEnabled() && matches.length < 4) {
    try {
      const res = await getPool().query(
        `SELECT question_text, subject, topic FROM practice_prelims_questions WHERE status = 'published' LIMIT 100`,
      );
      for (const r of res.rows) {
        const qText = String(r.question_text || '').trim();
        const hay = `${qText} ${r.subject || ''} ${r.topic || ''}`.toLowerCase();
        if (tokens.some((t) => hay.includes(t))) {
          matches.push({
            year: new Date().getFullYear(),
            examType: 'Prelims',
            questionText: qText.slice(0, 240),
          });
        }
        if (matches.length >= 4) break;
      }
    } catch {
      // optional
    }
  }

  return matches.slice(0, 4);
}

/**
 * Runs Notutorr Professor's 4-Tier Live Research Collector:
 *  - Tier 1 & 2 & 3 & 4 via Gemini Google Search Grounding against official UPSC sources
 *  - Parallel harvest of Notutorr's own Current Affairs & PYQ archives
 */
export async function collectProfessorResearch(params: {
  ai: GoogleGenAI;
  topic: string;
  subject: string;
  gsPaper: ProfessorGsPaper;
  syllabusSubtopic?: string;
  enableLiveWebSearch?: boolean;
}): Promise<ProfessorResearchDossier> {
  const { ai, topic, subject, gsPaper, syllabusSubtopic, enableLiveWebSearch = true } = params;
  const tokens = tokenizeTopic(topic, subject);

  const [caResult, pyqMatches, liveWebResult] = await Promise.all([
    collectInternalCurrentAffairs(tokens),
    collectInternalPyqs(tokens),
    enableLiveWebSearch
      ? (async (): Promise<{ text: string; citations: ProfessorResearchCitation[]; used: boolean }> => {
          try {
            const researchPrompt = `You are the Research Associate for Notutorr Professor (Senior UPSC CSE Faculty).
Conduct a fast, high-precision factual research sweep for the UPSC topic below using Google Search.

Topic: ${topic}
Subject: ${subject} (${gsPaper})
Micro-Focus: ${syllabusSubtopic || 'Complete UPSC Prelims + Mains coverage'}

Follow the 4-Tier UPSC Evidence Hierarchy:
1. Tier 1 (Static Core): NCERT / standard conceptual definitions & core mechanisms.
2. Tier 2 (Official Indian Primary): Constitution Articles, Amendments, Parliament Acts, Supreme Court judgments, PIB releases, Ministries, Economic Survey, NITI Aayog, RBI, PRS India, 2nd ARC.
3. Tier 3 (Global & Scientific): IPCC, UN agencies (FAO/UNEP/UNESCO/WHO), World Bank, IMF, NOAA, IUCN — exact report names & verified figures.
4. Tier 4 (Recent Spotlight): Major 2024–2026 policy, scientific, judicial, or Indian economic developments.

Output a tight, structured plain-text research brief (under 450 words) with bullet points under:
- WHY IN SPOTLIGHT (2024-2026 verified trigger)
- VERIFIED DATA & REPORTS (exact numbers + institution names)
- CONSTITUTIONAL / LEGAL / INSTITUTIONAL HOOKS
- INDIA IMPACT & POLICY INITIATIVES

STRICT RULE: Report ONLY verified facts from search results or authoritative institutions. Do not fabricate numbers or dates.`;

            const resp = await ai.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: researchPrompt,
              config: {
                tools: [{ googleSearch: {} }],
                temperature: 0.15,
              },
            });

            const groundingMeta = (resp as any).candidates?.[0]?.groundingMetadata;
            const rawCitations = extractCitationsFromGroundingMetadata(groundingMeta);
            const citations: ProfessorResearchCitation[] = rawCitations.map((c) => ({
              title: c.title,
              url: c.url,
              domain: c.domain,
              tier: classifyCitationTier(c.domain),
              approved: c.approved,
            }));

            return {
              text: String(resp.text || '').trim().slice(0, 3200),
              citations,
              used: Boolean(resp.text && resp.text.trim().length > 40),
            };
          } catch (err) {
            console.warn('[Professor Research Collector] Live Google Search grounding unavailable, falling back:', (err as any)?.message || err);
            return { text: '', citations: [], used: false };
          }
        })()
      : Promise.resolve({ text: '', citations: [], used: false }),
  ]);

  const citations: ProfessorResearchCitation[] = [...liveWebResult.citations];
  for (const ca of caResult.matches) {
    if (ca.sourceUrl && !citations.some((c) => c.url === ca.sourceUrl)) {
      let domain = 'notutorr.com';
      try {
        domain = new URL(ca.sourceUrl).hostname.replace(/^www\./, '');
      } catch {
        // ignore
      }
      citations.push({
        title: `${ca.source}: ${ca.title}`,
        url: ca.sourceUrl,
        domain,
        tier: 'Notutorr Internal',
        approved: true,
      });
    }
  }

  const summaryParts: string[] = [];
  if (liveWebResult.text) {
    summaryParts.push(`=== LIVE 4-TIER WEB RESEARCH BRIEF ===\n${liveWebResult.text}`);
  }
  if (caResult.matches.length > 0) {
    summaryParts.push(
      `=== NOTUTORR INTERNAL CURRENT AFFAIRS MATCHES ===\n` +
        caResult.matches
          .map((m) => `- [${m.date || 'Recent'}] (${m.gsPaper}) ${m.title}: ${m.summary}`)
          .join('\n'),
    );
  }
  if (pyqMatches.length > 0) {
    summaryParts.push(
      `=== NOTUTORR VERIFIED PYQ MATCHES ===\n` +
        pyqMatches.map((p) => `- [${p.year} ${p.examType}] ${p.questionText}`).join('\n'),
    );
  }

  return {
    collectedAt: new Date().toISOString(),
    liveSearchUsed: liveWebResult.used,
    researchSummary: summaryParts.join('\n\n'),
    citations: citations.slice(0, 10),
    internalCaMatches: caResult.matches.map((m) => ({
      title: m.title,
      date: m.date,
      gsPaper: m.gsPaper,
      source: m.source,
    })),
    internalPyqMatches: pyqMatches,
  };
}
