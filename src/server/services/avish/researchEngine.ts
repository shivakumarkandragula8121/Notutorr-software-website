export const APPROVED_UPSC_SOURCES = [
  { name: 'UPSC Official', domain: 'upsc.gov.in' },
  { name: 'Press Information Bureau (PIB)', domain: 'pib.gov.in' },
  { name: 'India Code', domain: 'indiacode.nic.in' },
  { name: 'Gazette of India', domain: 'egazette.gov.in' },
  { name: 'Reserve Bank of India (RBI)', domain: 'rbi.org.in' },
  { name: 'NITI Aayog', domain: 'niti.gov.in' },
  { name: 'MoSPI', domain: 'mospi.gov.in' },
  { name: 'PRS Legislative Research', domain: 'prsindia.org' },
  { name: 'Supreme Court of India', domain: 'sci.gov.in' },
  { name: 'United Nations', domain: 'un.org' },
  { name: 'World Bank', domain: 'worldbank.org' },
  { name: 'International Monetary Fund (IMF)', domain: 'imf.org' },
  { name: 'World Health Organization (WHO)', domain: 'who.int' },
  { name: 'IPCC', domain: 'ipcc.ch' },
  { name: 'The Hindu', domain: 'thehindu.com' },
  { name: 'The Indian Express', domain: 'indianexpress.com' },
];

export interface ResearchCitation {
  title: string;
  url: string;
  domain: string;
  approved: boolean;
  publishedAt?: string;
}

export function extractCitationsFromGroundingMetadata(metadata: any): ResearchCitation[] {
  const chunks = metadata?.groundingChunks || [];
  const seen = new Set<string>();
  const citations: ResearchCitation[] = [];

  for (const chunk of chunks) {
    const uri = chunk?.web?.uri;
    const title = chunk?.web?.title || 'Source';
    if (!uri || typeof uri !== 'string' || !uri.startsWith('http')) continue;
    if (seen.has(uri)) continue;
    seen.add(uri);

    let domain = '';
    try {
      domain = new URL(uri).hostname.replace(/^www\./, '');
    } catch {
      domain = '';
    }

    const approved = APPROVED_UPSC_SOURCES.some(
      (s) => domain === s.domain || domain.endsWith(`.${s.domain}`)
    );

    citations.push({
      title: String(title).trim(),
      url: uri,
      domain,
      approved,
    });
  }

  // Prioritise approved official / standard UPSC sources first
  citations.sort((a, b) => Number(b.approved) - Number(a.approved));
  return citations.slice(0, 8);
}

export function buildResearchInstruction(requiresLiveResearch: boolean, hasLiveSearch: boolean): string {
  if (!requiresLiveResearch) {
    return '';
  }
  if (!hasLiveSearch) {
    return `
CURRENT AFFAIRS & RESEARCH TRANSPARENCY RULE:
- Live internet research is currently unavailable in this environment.
- Explicitly inform the student that live web search was not available, do NOT pretend a live search occurred, and clearly label the knowledge cutoff/date of any figures you mention.`;
  }

  return `
CURRENT AFFAIRS & RESEARCH WORKFLOW (MANDATORY):
1. Use Google Search grounding to verify recent developments, official statistics, Acts, Bills, and Supreme Court judgments.
2. Prioritise official and standard UPSC sources: UPSC, PIB, Government Ministries, India Code, Gazette of India, RBI, NITI Aayog, MoSPI, PRS India, Supreme Court judgments, UN, World Bank, IMF, WHO, IPCC, The Hindu, and The Indian Express.
3. Include publication dates where available and flag any outdated statistics.
4. Clearly distinguish: (a) Official Facts, (b) Expert Analysis, and (c) Editorial Opinions.
5. Never invent URLs, report names, or dates.`;
}
