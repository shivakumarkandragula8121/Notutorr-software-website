import crypto from 'crypto';
import { getPool, isPostgresEnabled, setPostgresReachable } from '../../database/pgAdapter';
import { db } from '../../database/db';
import type {
  AcademicBrief,
  AcademicSectionKey,
  KnowledgeAdminConfig,
  KnowledgeSectionRule,
  SavedBookmarkEntry,
  SearchHistoryEntry,
  TrustedSourceRule,
} from '../../../types/knowledgeEngine';

export const DEFAULT_KNOWLEDGE_SECTIONS: KnowledgeSectionRule[] = [
  {
    key: 'conceptual_intro',
    label: '1. Conceptual Introduction and Definition',
    enabled: true,
    order: 1,
    customInstruction: 'Define clearly in simple academic language, state official definitions where applicable, explain why it matters, and introduce core terminology.',
  },
  {
    key: 'background_evolution',
    label: '2. Background and Evolution',
    enabled: true,
    order: 2,
    customInstruction: 'Cover historical origins, reasons for emergence, major milestones, and evolution over time.',
  },
  {
    key: 'fundamentals',
    label: '3. Basic Information and Fundamentals',
    enabled: true,
    order: 3,
    customInstruction: 'Present core concepts, characteristics, components, classification, structure, and essential facts.',
  },
  {
    key: 'detailed_explanation',
    label: '4. Detailed Explanation',
    enabled: true,
    order: 4,
    customInstruction: 'Explain in numbered points covering what it means, how it works, why it matters, practical examples, and India relevance using tables/bullets.',
  },
  {
    key: 'structure_mechanism',
    label: '5. Structure, Mechanism and Functioning',
    enabled: true,
    order: 5,
    customInstruction: 'Adapt deeply to subject domain (composition/voting for bodies, atomic/molecular mechanisms for science, legislative/judicial procedure, atmospheric physics for climate).',
  },
  {
    key: 'india_connection',
    label: "6. India's Connection",
    enabled: true,
    order: 6,
    customInstruction: "Explain India's historical position, current policy, strategic/diplomatic/constitutional/economic significance, membership/reforms, and achievements.",
  },
  {
    key: 'international_context',
    label: '7. International and Global Context',
    enabled: true,
    order: 7,
    customInstruction: 'Cover major countries, global agreements, conventions, geopolitical implications, and international comparisons.',
  },
  {
    key: 'recent_developments',
    label: '8. Recent Developments – Latest 24 Months',
    enabled: true,
    order: 8,
    customInstruction: 'Include rolling 24-month verified developments with event date, publication date, status tag (Confirmed Event / Announcement / Proposal / Ongoing Negotiation / Future Target), India position, and source links.',
  },
  {
    key: 'data_reports',
    label: '9. Latest Data, Reports and Statistics',
    enabled: true,
    order: 9,
    customInstruction: 'Cite official Economic Survey, NITI Aayog, MoSPI, RBI, Census, UN, World Bank, IMF, and IPCC indicators with value, unit, reference year, organization, and source link.',
  },
  {
    key: 'policies_initiatives',
    label: '10. Government Policies and Initiatives',
    enabled: true,
    order: 10,
    customInstruction: 'Detail constitutional provisions, Acts, amendments, government schemes, missions, expert committees, and institutional mechanisms.',
  },
  {
    key: 'challenges_analysis',
    label: '11. Challenges and Critical Analysis',
    enabled: true,
    order: 11,
    customInstruction: 'Analyze applicable dimensions (Political, Economic, Social, Environmental, Institutional, Technological, Ethical, Geopolitical, Administrative) without forcing irrelevant dimensions.',
  },
  {
    key: 'way_forward',
    label: '12. Way Forward',
    enabled: true,
    order: 12,
    customInstruction: 'Offer practical, evidence-based policy, institutional, technological, international, and sustainable development recommendations.',
  },
  {
    key: 'syllabus_integration',
    label: '13. UPSC Syllabus Integration',
    enabled: true,
    order: 13,
    customInstruction: 'Map accurately to GS Papers I–IV, Essay, Geography Optional, and other relevant optional syllabi with exact theme connections.',
  },
  {
    key: 'prelims_relevance',
    label: '14. UPSC Prelims Relevance',
    enabled: true,
    order: 14,
    customInstruction: 'List high-yield Prelims facts, conceptual distinctions, common misconceptions, statement traps, and practice MCQs with explanations.',
  },
  {
    key: 'mains_relevance',
    label: '15. UPSC Mains Relevance',
    enabled: true,
    order: 15,
    customInstruction: 'Provide target GS papers, question themes, analytical dimensions, and Intro/Body/Conclusion answer frameworks.',
  },
  {
    key: 'previous_year_questions',
    label: '16. Previous-Year Questions',
    enabled: true,
    order: 16,
    customInstruction: 'Display strictly verified UPSC Prelims & Mains PYQs matching the topic without inventing years or questions.',
  },
  {
    key: 'related_topics',
    label: '17. Related Topics and Knowledge Connections',
    enabled: true,
    order: 17,
    customInstruction: 'Connect interconnected UPSC topics so students can jump directly into complete academic briefs.',
  },
  {
    key: 'references',
    label: '18. References and Further Reading',
    enabled: true,
    order: 18,
    customInstruction: 'Categorize authentic clickable references across Official Government, International Organisations, Research Publications, Reports, Reputed Newspapers, and Encyclopaedias.',
  },
];

export const DEFAULT_TRUSTED_SOURCES: TrustedSourceRule[] = [
  { id: 'src-pib', name: 'Press Information Bureau (PIB)', domain: 'pib.gov.in', category: 'Official Government Sources', priorityTier: 1, enabled: true },
  { id: 'src-mea', name: 'Ministry of External Affairs', domain: 'mea.gov.in', category: 'Official Government Sources', priorityTier: 1, enabled: true },
  { id: 'src-indiacode', name: 'India Code', domain: 'indiacode.nic.in', category: 'Official Government Sources', priorityTier: 1, enabled: true },
  { id: 'src-sci', name: 'Supreme Court of India', domain: 'sci.gov.in', category: 'Official Government Sources', priorityTier: 1, enabled: true },
  { id: 'src-rbi', name: 'Reserve Bank of India (RBI)', domain: 'rbi.org.in', category: 'Official Government Sources', priorityTier: 1, enabled: true },
  { id: 'src-niti', name: 'NITI Aayog', domain: 'niti.gov.in', category: 'Official Government Sources', priorityTier: 1, enabled: true },
  { id: 'src-mospi', name: 'MoSPI', domain: 'mospi.gov.in', category: 'Official Government Sources', priorityTier: 1, enabled: true },
  { id: 'src-prs', name: 'PRS Legislative Research', domain: 'prsindia.org', category: 'Reports and Documents', priorityTier: 1, enabled: true },
  { id: 'src-imd', name: 'India Meteorological Department', domain: 'mausam.imd.gov.in', category: 'Official Government Sources', priorityTier: 1, enabled: true },
  { id: 'src-un', name: 'United Nations', domain: 'un.org', category: 'International Organisations', priorityTier: 1, enabled: true },
  { id: 'src-wb', name: 'World Bank', domain: 'worldbank.org', category: 'International Organisations', priorityTier: 1, enabled: true },
  { id: 'src-imf', name: 'International Monetary Fund', domain: 'imf.org', category: 'International Organisations', priorityTier: 1, enabled: true },
  { id: 'src-ipcc', name: 'IPCC', domain: 'ipcc.ch', category: 'International Organisations', priorityTier: 1, enabled: true },
  { id: 'src-who', name: 'World Health Organization', domain: 'who.int', category: 'International Organisations', priorityTier: 1, enabled: true },
  { id: 'src-wto', name: 'World Trade Organization', domain: 'wto.org', category: 'International Organisations', priorityTier: 1, enabled: true },
  { id: 'src-nature', name: 'Nature / Peer-Reviewed Science', domain: 'nature.com', category: 'Research Publications', priorityTier: 2, enabled: true },
  { id: 'src-hindu', name: 'The Hindu', domain: 'thehindu.com', category: 'Reputed Newspapers', priorityTier: 3, enabled: true },
  { id: 'src-ie', name: 'The Indian Express', domain: 'indianexpress.com', category: 'Reputed Newspapers', priorityTier: 3, enabled: true },
  { id: 'src-wiki', name: 'Wikipedia', domain: 'en.wikipedia.org', category: 'Encyclopaedia and Background References', priorityTier: 4, enabled: true },
  { id: 'src-britannica', name: 'Encyclopaedia Britannica', domain: 'britannica.com', category: 'Encyclopaedia and Background References', priorityTier: 4, enabled: true },
];

export const DEFAULT_KNOWLEDGE_ADMIN_CONFIG: KnowledgeAdminConfig = {
  researchProvider: 'gemini_grounding_and_wiki',
  imageProvider: 'wikimedia_commons',
  enableImageRetrieval: true,
  maxImagesPerBrief: 3,
  requireImageAttribution: true,
  currentAffairsWindowMonths: 24,
  maxBriefOutputTokens: 6144,
  cacheTtlHours: 24,
  sections: DEFAULT_KNOWLEDGE_SECTIONS,
  trustedSources: DEFAULT_TRUSTED_SOURCES,
  blockedDomains: [],
};

let knowledgeSchemaEnsured = false;

export async function ensureKnowledgeEngineSchema(): Promise<void> {
  if (knowledgeSchemaEnsured || !isPostgresEnabled()) return;
  await getPool().query(`
    CREATE TABLE IF NOT EXISTS academic_topics (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      topic TEXT NOT NULL,
      primary_domain TEXT NOT NULL DEFAULT 'general',
      categories_json JSONB NOT NULL DEFAULT '[]'::jsonb,
      classification_json JSONB NOT NULL DEFAULT '{}'::jsonb,
      brief_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
      version INTEGER NOT NULL DEFAULT 1,
      live_research_used BOOLEAN NOT NULL DEFAULT FALSE,
      last_checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      flagged_for_quality BOOLEAN NOT NULL DEFAULT FALSE,
      quality_note TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS academic_sections (
      id TEXT PRIMARY KEY,
      topic_id TEXT NOT NULL REFERENCES academic_topics(id) ON DELETE CASCADE,
      section_key TEXT NOT NULL,
      section_order INTEGER NOT NULL DEFAULT 1,
      title TEXT NOT NULL,
      markdown_content TEXT NOT NULL DEFAULT '',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS source_references (
      id TEXT PRIMARY KEY,
      topic_id TEXT NOT NULL REFERENCES academic_topics(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      url TEXT NOT NULL,
      domain TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'Official Government Sources',
      priority_tier INTEGER NOT NULL DEFAULT 1,
      publication_date TEXT DEFAULT '',
      verified BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS topic_images (
      id TEXT PRIMARY KEY,
      topic_id TEXT NOT NULL REFERENCES academic_topics(id) ON DELETE CASCADE,
      url TEXT NOT NULL,
      thumbnail_url TEXT DEFAULT '',
      caption TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'Educational Visual',
      creator_or_org TEXT NOT NULL DEFAULT '',
      source_page_url TEXT NOT NULL DEFAULT '',
      attribution TEXT NOT NULL DEFAULT '',
      license TEXT NOT NULL DEFAULT '',
      license_url TEXT DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS topic_relationships (
      id TEXT PRIMARY KEY,
      topic_id TEXT NOT NULL REFERENCES academic_topics(id) ON DELETE CASCADE,
      related_topic TEXT NOT NULL,
      related_slug TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT '',
      reason TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS upsc_syllabus_mapping (
      id TEXT PRIMARY KEY,
      topic_id TEXT NOT NULL REFERENCES academic_topics(id) ON DELETE CASCADE,
      gs_paper TEXT NOT NULL,
      syllabus_theme TEXT NOT NULL,
      connection_explanation TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS upsc_previous_year_questions (
      id TEXT PRIMARY KEY,
      topic_id TEXT REFERENCES academic_topics(id) ON DELETE SET NULL,
      year INTEGER NOT NULL,
      exam_type TEXT NOT NULL DEFAULT 'Prelims',
      paper TEXT NOT NULL DEFAULT 'GS-I',
      question_text TEXT NOT NULL,
      answer_or_approach TEXT NOT NULL DEFAULT '',
      source_ref TEXT NOT NULL DEFAULT 'notutorr_db',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS ai_search_history (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      query TEXT NOT NULL,
      slug TEXT NOT NULL,
      categories_json JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS user_bookmarks (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      brief_id TEXT NOT NULL,
      slug TEXT NOT NULL,
      topic TEXT NOT NULL,
      categories_json JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (user_id, slug)
    );

    CREATE TABLE IF NOT EXISTS saved_academic_briefs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      brief_id TEXT NOT NULL,
      slug TEXT NOT NULL,
      topic TEXT NOT NULL,
      notebook_entry_id TEXT DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (user_id, slug)
    );

    ALTER TABLE ai_system_settings ADD COLUMN IF NOT EXISTS knowledge_config JSONB NOT NULL DEFAULT '{}'::jsonb;
    ALTER TABLE ai_query_logs ADD COLUMN IF NOT EXISTS topic_slug TEXT DEFAULT '';
    ALTER TABLE ai_query_logs ADD COLUMN IF NOT EXISTS cached BOOLEAN NOT NULL DEFAULT FALSE;
  `);
  knowledgeSchemaEnsured = true;
}

export function slugifyTopic(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 100);
}

function mergeKnowledgeAdminConfig(raw?: Partial<KnowledgeAdminConfig> | null): KnowledgeAdminConfig {
  const existingMap = new Map<AcademicSectionKey, KnowledgeSectionRule>();
  for (const s of raw?.sections || []) {
    existingMap.set(s.key, s);
  }
  const mergedSections = DEFAULT_KNOWLEDGE_SECTIONS.map((def) => ({
    ...def,
    ...(existingMap.get(def.key) || {}),
  })).sort((a, b) => a.order - b.order);

  return {
    ...DEFAULT_KNOWLEDGE_ADMIN_CONFIG,
    ...(raw || {}),
    maxImagesPerBrief: Math.max(0, Math.min(8, Number(raw?.maxImagesPerBrief ?? DEFAULT_KNOWLEDGE_ADMIN_CONFIG.maxImagesPerBrief))),
    currentAffairsWindowMonths: Math.max(6, Math.min(60, Number(raw?.currentAffairsWindowMonths ?? 24))),
    maxBriefOutputTokens: Math.max(1500, Math.min(8192, Number(raw?.maxBriefOutputTokens ?? 6144))),
    cacheTtlHours: Math.max(1, Math.min(168, Number(raw?.cacheTtlHours ?? 24))),
    sections: mergedSections,
    trustedSources:
      Array.isArray(raw?.trustedSources) && raw.trustedSources.length > 0
        ? raw.trustedSources
        : DEFAULT_TRUSTED_SOURCES,
    blockedDomains: Array.isArray(raw?.blockedDomains) ? raw.blockedDomains : [],
  };
}

async function pgSafe<T>(pgOp: () => Promise<T>, fallbackOp: () => T | Promise<T>): Promise<T> {
  if (!isPostgresEnabled()) return fallbackOp();
  try {
    await ensureKnowledgeEngineSchema();
    return await pgOp();
  } catch (err: any) {
    const msg = String(err?.message || err || '');
    if (/ECONNREFUSED|ETIMEDOUT|ENOTFOUND|Connection terminated|timeout/i.test(msg)) {
      setPostgresReachable(false);
      return fallbackOp();
    }
    throw err;
  }
}

export const knowledgeEngineStore = {
  async getAdminConfig(): Promise<KnowledgeAdminConfig> {
    const localFallback = () => mergeKnowledgeAdminConfig((db.get() as any)?.knowledgeAdminConfig);
    return pgSafe(
      async () => {
        const res = await getPool().query(
          'SELECT knowledge_config FROM ai_system_settings WHERE id = $1 LIMIT 1',
          ['default']
        );
        const pgRaw = res.rows[0]?.knowledge_config;
        if (!pgRaw || Object.keys(pgRaw).length === 0) {
          const merged = localFallback();
          await this.saveAdminConfig(merged);
          return merged;
        }
        return mergeKnowledgeAdminConfig(pgRaw);
      },
      localFallback
    );
  },

  async saveAdminConfig(patch: Partial<KnowledgeAdminConfig>): Promise<KnowledgeAdminConfig> {
    const existing = await this.getAdminConfig();
    const next = mergeKnowledgeAdminConfig({ ...existing, ...patch });

    db.update((draft: any) => {
      draft.knowledgeAdminConfig = next;
    });

    if (isPostgresEnabled()) {
      try {
        await ensureKnowledgeEngineSchema();
        await getPool().query(
          `INSERT INTO ai_system_settings (id, knowledge_config, updated_at)
           VALUES ('default', $1::jsonb, NOW())
           ON CONFLICT (id) DO UPDATE SET
             knowledge_config = EXCLUDED.knowledge_config,
             updated_at = NOW()`,
          [JSON.stringify(next)]
        );
      } catch {
        setPostgresReachable(false);
      }
    }
    return next;
  },

  async getCachedBriefBySlug(slug: string, cacheTtlHours = 24): Promise<AcademicBrief | null> {
    const cutoffMs = Date.now() - cacheTtlHours * 3600_000;
    const localLookup = () => {
      const map: Record<string, AcademicBrief> = (db.get() as any)?.academicBriefsBySlug || {};
      const found = map[slug];
      if (!found) return null;
      const updatedMs = new Date(found.updatedAt).getTime();
      if (Number.isNaN(updatedMs) || updatedMs < cutoffMs) return null;
      return { ...found, cached: true };
    };

    return pgSafe(async () => {
      const res = await getPool().query(
        'SELECT brief_payload, updated_at, flagged_for_quality, quality_note, version FROM academic_topics WHERE slug = $1 LIMIT 1',
        [slug]
      );
      const row = res.rows[0];
      if (!row?.brief_payload?.id) return localLookup();
      const updatedMs = new Date(row.updated_at).getTime();
      if (Number.isNaN(updatedMs) || updatedMs < cutoffMs) return null;
      return {
        ...(row.brief_payload as AcademicBrief),
        version: Number(row.version || row.brief_payload.version || 1),
        flaggedForQuality: Boolean(row.flagged_for_quality),
        qualityNote: row.quality_note || '',
        cached: true,
      };
    }, localLookup);
  },

  async saveAcademicBrief(brief: AcademicBrief): Promise<AcademicBrief> {
    const slug = brief.slug || slugifyTopic(brief.topic);
    const stored: AcademicBrief = { ...brief, slug, cached: false };

    db.update((draft: any) => {
      if (!draft.academicBriefsBySlug) draft.academicBriefsBySlug = {};
      const prev = draft.academicBriefsBySlug[slug];
      if (prev) stored.version = Number(prev.version || 1) + 1;
      draft.academicBriefsBySlug[slug] = stored;
    });

    if (isPostgresEnabled()) {
      try {
        await ensureKnowledgeEngineSchema();
        const client = await getPool().connect();
        try {
          await client.query('BEGIN');
          const upRes = await client.query(
            `INSERT INTO academic_topics
               (id, slug, topic, primary_domain, categories_json, classification_json, brief_payload,
                version, live_research_used, last_checked_at, updated_at)
             VALUES ($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7::jsonb,$8,$9,NOW(),NOW())
             ON CONFLICT (slug) DO UPDATE SET
               topic = EXCLUDED.topic,
               primary_domain = EXCLUDED.primary_domain,
               categories_json = EXCLUDED.categories_json,
               classification_json = EXCLUDED.classification_json,
               brief_payload = EXCLUDED.brief_payload,
               version = academic_topics.version + 1,
               live_research_used = EXCLUDED.live_research_used,
               last_checked_at = NOW(),
               updated_at = NOW()
             RETURNING id, version`,
            [
              stored.id,
              slug,
              stored.topic,
              stored.classification.primaryDomain,
              JSON.stringify(stored.classification.categories),
              JSON.stringify(stored.classification),
              JSON.stringify(stored),
              stored.version,
              stored.liveResearchUsed,
            ]
          );
          const topicId = upRes.rows[0].id;
          stored.id = topicId;
          stored.version = Number(upRes.rows[0].version || stored.version);

          await client.query('DELETE FROM academic_sections WHERE topic_id = $1', [topicId]);
          for (const sec of stored.sections) {
            await client.query(
              `INSERT INTO academic_sections (id, topic_id, section_key, section_order, title, markdown_content)
               VALUES ($1,$2,$3,$4,$5,$6)`,
              [`sec-${crypto.randomUUID()}`, topicId, sec.key, sec.order, sec.title, sec.markdown]
            );
          }

          await client.query('DELETE FROM source_references WHERE topic_id = $1', [topicId]);
          for (const ref of stored.references) {
            await client.query(
              `INSERT INTO source_references (id, topic_id, title, url, domain, category, priority_tier, publication_date, verified)
               VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
              [
                `ref-${crypto.randomUUID()}`,
                topicId,
                ref.title,
                ref.url,
                ref.domain,
                ref.category,
                ref.priorityTier,
                ref.publicationDate || '',
                ref.verified,
              ]
            );
          }

          await client.query('DELETE FROM topic_images WHERE topic_id = $1', [topicId]);
          for (const img of stored.images) {
            await client.query(
              `INSERT INTO topic_images (id, topic_id, url, thumbnail_url, caption, category, creator_or_org, source_page_url, attribution, license, license_url)
               VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
              [
                `img-${crypto.randomUUID()}`,
                topicId,
                img.url,
                img.thumbnailUrl || '',
                img.caption,
                img.category,
                img.creatorOrOrg,
                img.sourcePageUrl,
                img.attribution,
                img.license,
                img.licenseUrl || '',
              ]
            );
          }

          await client.query('DELETE FROM topic_relationships WHERE topic_id = $1', [topicId]);
          for (const rel of stored.relatedTopics) {
            await client.query(
              `INSERT INTO topic_relationships (id, topic_id, related_topic, related_slug, category, reason)
               VALUES ($1,$2,$3,$4,$5,$6)`,
              [`rel-${crypto.randomUUID()}`, topicId, rel.title, slugifyTopic(rel.title), rel.category, rel.reason]
            );
          }

          await client.query('DELETE FROM upsc_syllabus_mapping WHERE topic_id = $1', [topicId]);
          for (const syl of stored.syllabusMappings) {
            await client.query(
              `INSERT INTO upsc_syllabus_mapping (id, topic_id, gs_paper, syllabus_theme, connection_explanation)
               VALUES ($1,$2,$3,$4,$5)`,
              [`syl-${crypto.randomUUID()}`, topicId, syl.paper, syl.syllabusTheme, syl.connection]
            );
          }

          await client.query('COMMIT');
        } catch (err) {
          await client.query('ROLLBACK');
          throw err;
        } finally {
          client.release();
        }
      } catch {
        setPostgresReachable(false);
      }
    }

    return stored;
  },

  async recordSearchHistory(
    userId: string,
    query: string,
    slug: string,
    categories: string[]
  ): Promise<void> {
    const entry: SearchHistoryEntry = {
      id: `sh-${crypto.randomUUID()}`,
      query,
      slug,
      categories,
      createdAt: new Date().toISOString(),
    };
    db.update((draft: any) => {
      if (!draft.aiSearchHistoryByUser) draft.aiSearchHistoryByUser = {};
      const prev: SearchHistoryEntry[] = draft.aiSearchHistoryByUser[userId] || [];
      draft.aiSearchHistoryByUser[userId] = [
        entry,
        ...prev.filter((x) => x.slug !== slug),
      ].slice(0, 30);
    });

    if (isPostgresEnabled()) {
      try {
        await ensureKnowledgeEngineSchema();
        await getPool().query(
          `INSERT INTO ai_search_history (id, user_id, query, slug, categories_json)
           VALUES ($1,$2,$3,$4,$5::jsonb)`,
          [entry.id, userId, query, slug, JSON.stringify(categories)]
        );
      } catch {
        setPostgresReachable(false);
      }
    }
  },

  async getSearchHistory(userId: string): Promise<SearchHistoryEntry[]> {
    const localList = () => ((db.get() as any)?.aiSearchHistoryByUser?.[userId] || []).slice(0, 20);
    return pgSafe(async () => {
      const res = await getPool().query(
        `SELECT id, query, slug, categories_json, created_at
         FROM ai_search_history
         WHERE user_id = $1
         ORDER BY created_at DESC
         LIMIT 25`,
        [userId]
      );
      const seen = new Set<string>();
      const list: SearchHistoryEntry[] = [];
      for (const r of res.rows) {
        if (seen.has(r.slug)) continue;
        seen.add(r.slug);
        list.push({
          id: r.id,
          query: r.query,
          slug: r.slug,
          categories: Array.isArray(r.categories_json) ? r.categories_json : [],
          createdAt: r.created_at ? new Date(r.created_at).toISOString() : '',
        });
      }
      return list;
    }, localList);
  },

  async toggleBookmark(
    userId: string,
    briefId: string,
    slug: string,
    topic: string,
    categories: string[]
  ): Promise<{ bookmarked: boolean; bookmarks: SavedBookmarkEntry[] }> {
    let bookmarked = true;
    db.update((draft: any) => {
      if (!draft.userBookmarksByUser) draft.userBookmarksByUser = {};
      const prev: SavedBookmarkEntry[] = draft.userBookmarksByUser[userId] || [];
      const exists = prev.some((b) => b.slug === slug);
      if (exists) {
        bookmarked = false;
        draft.userBookmarksByUser[userId] = prev.filter((b) => b.slug !== slug);
      } else {
        bookmarked = true;
        draft.userBookmarksByUser[userId] = [
          { id: `bm-${crypto.randomUUID()}`, briefId, slug, topic, categories, createdAt: new Date().toISOString() },
          ...prev,
        ];
      }
    });

    if (isPostgresEnabled()) {
      try {
        await ensureKnowledgeEngineSchema();
        const p = getPool();
        const existing = await p.query('SELECT id FROM user_bookmarks WHERE user_id = $1 AND slug = $2 LIMIT 1', [
          userId,
          slug,
        ]);
        if (existing.rows[0]) {
          bookmarked = false;
          await p.query('DELETE FROM user_bookmarks WHERE id = $1', [existing.rows[0].id]);
        } else {
          bookmarked = true;
          await p.query(
            `INSERT INTO user_bookmarks (id, user_id, brief_id, slug, topic, categories_json)
             VALUES ($1,$2,$3,$4,$5,$6::jsonb)`,
            [`bm-${crypto.randomUUID()}`, userId, briefId, slug, topic, JSON.stringify(categories)]
          );
        }
        return { bookmarked, bookmarks: await this.getBookmarks(userId) };
      } catch {
        setPostgresReachable(false);
      }
    }

    return { bookmarked, bookmarks: (db.get() as any)?.userBookmarksByUser?.[userId] || [] };
  },

  async getBookmarks(userId: string): Promise<SavedBookmarkEntry[]> {
    const localList = () => (db.get() as any)?.userBookmarksByUser?.[userId] || [];
    return pgSafe(async () => {
      const res = await getPool().query(
        'SELECT id, brief_id, slug, topic, categories_json, created_at FROM user_bookmarks WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50',
        [userId]
      );
      return res.rows.map((r) => ({
        id: r.id,
        briefId: r.brief_id,
        slug: r.slug,
        topic: r.topic,
        categories: Array.isArray(r.categories_json) ? r.categories_json : [],
        createdAt: r.created_at ? new Date(r.created_at).toISOString() : '',
      }));
    }, localList);
  },

  async saveToLearningSpace(userId: string, brief: AcademicBrief): Promise<{ id: string }> {
    const id = `sb-${crypto.randomUUID()}`;
    db.update((draft: any) => {
      if (!draft.savedAcademicBriefsByUser) draft.savedAcademicBriefsByUser = {};
      const prev: any[] = draft.savedAcademicBriefsByUser[userId] || [];
      draft.savedAcademicBriefsByUser[userId] = [
        { id, briefId: brief.id, slug: brief.slug, topic: brief.topic, createdAt: new Date().toISOString() },
        ...prev.filter((x) => x.slug !== brief.slug),
      ];
    });
    if (isPostgresEnabled()) {
      try {
        await ensureKnowledgeEngineSchema();
        await getPool().query(
          `INSERT INTO saved_academic_briefs (id, user_id, brief_id, slug, topic)
           VALUES ($1,$2,$3,$4,$5)
           ON CONFLICT (user_id, slug) DO UPDATE SET brief_id = EXCLUDED.brief_id`,
          [id, userId, brief.id, brief.slug, brief.topic]
        );
      } catch {
        setPostgresReachable(false);
      }
    }
    return { id };
  },

  async listTopicsForQualityAdmin(): Promise<
    Array<{
      id: string;
      slug: string;
      topic: string;
      primaryDomain: string;
      categories: string[];
      version: number;
      liveResearchUsed: boolean;
      referencesCount: number;
      imagesCount: number;
      lastCheckedAt: string;
      flaggedForQuality: boolean;
      qualityNote: string;
    }>
  > {
    const localList = () => {
      const map: Record<string, AcademicBrief> = (db.get() as any)?.academicBriefsBySlug || {};
      return Object.values(map)
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .map((b) => ({
          id: b.id,
          slug: b.slug,
          topic: b.topic,
          primaryDomain: b.classification.primaryDomain,
          categories: b.classification.categories,
          version: b.version || 1,
          liveResearchUsed: b.liveResearchUsed,
          referencesCount: b.references.length,
          imagesCount: b.images.length,
          lastCheckedAt: b.lastCheckedDate || b.updatedAt,
          flaggedForQuality: Boolean(b.flaggedForQuality),
          qualityNote: b.qualityNote || '',
        }));
    };

    return pgSafe(async () => {
      const res = await getPool().query(`
        SELECT id, slug, topic, primary_domain, categories_json, version, live_research_used,
               last_checked_at, flagged_for_quality, quality_note, brief_payload
        FROM academic_topics
        ORDER BY updated_at DESC
        LIMIT 100
      `);
      return res.rows.map((r) => ({
        id: r.id,
        slug: r.slug,
        topic: r.topic,
        primaryDomain: r.primary_domain,
        categories: Array.isArray(r.categories_json) ? r.categories_json : [],
        version: Number(r.version || 1),
        liveResearchUsed: Boolean(r.live_research_used),
        referencesCount: Array.isArray(r.brief_payload?.references) ? r.brief_payload.references.length : 0,
        imagesCount: Array.isArray(r.brief_payload?.images) ? r.brief_payload.images.length : 0,
        lastCheckedAt: r.last_checked_at ? new Date(r.last_checked_at).toISOString() : '',
        flaggedForQuality: Boolean(r.flagged_for_quality),
        qualityNote: r.quality_note || '',
      }));
    }, localList);
  },

  async flagTopicQuality(slug: string, flagged: boolean, qualityNote: string): Promise<boolean> {
    let found = false;
    db.update((draft: any) => {
      if (draft.academicBriefsBySlug?.[slug]) {
        draft.academicBriefsBySlug[slug].flaggedForQuality = flagged;
        draft.academicBriefsBySlug[slug].qualityNote = qualityNote;
        found = true;
      }
    });
    if (isPostgresEnabled()) {
      try {
        await ensureKnowledgeEngineSchema();
        const res = await getPool().query(
          'UPDATE academic_topics SET flagged_for_quality = $2, quality_note = $3, updated_at = NOW() WHERE slug = $1',
          [slug, flagged, qualityNote]
        );
        found = found || (res.rowCount || 0) > 0;
      } catch {
        setPostgresReachable(false);
      }
    }
    return found;
  },

  async invalidateCachedTopic(slug: string): Promise<boolean> {
    let deleted = false;
    db.update((draft: any) => {
      if (draft.academicBriefsBySlug?.[slug]) {
        delete draft.academicBriefsBySlug[slug];
        deleted = true;
      }
    });
    if (isPostgresEnabled()) {
      try {
        await ensureKnowledgeEngineSchema();
        const res = await getPool().query('DELETE FROM academic_topics WHERE slug = $1', [slug]);
        deleted = deleted || (res.rowCount || 0) > 0;
      } catch {
        setPostgresReachable(false);
      }
    }
    return deleted;
  },
};
