import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { db } from '../database/db';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import type { AdminNewsCapsule } from '../../types/admin';
import type {
  CaEligibleArticleCandidate,
  CaSynopsisDashboardMetrics,
  CaSynopsisSection,
  CaSynopsisSectionType,
  CaSynopsisStatus,
  CaSynopsisTopic,
  CaSynopsisTopicStatus,
  DailyCaSynopsis,
  DailyCaSynopsisDetail,
  StudentCaSynopsisPayload,
} from '../../types/caSynopsis';
import { getDailyCurrentAffairsCollection } from '../../data/currentAffairsDailyData';

const DATA_DIR =
  process.env.NOTUTORR_DATA_DIR ||
  (process.cwd().includes('hbuilds') ? path.join(os.tmpdir(), 'notutorr-data') : path.resolve(process.cwd(), 'data'));
const SYNOPSIS_LOCAL_FILE = path.join(DATA_DIR, 'ca_synopsis_local.json');

export function getTodayIstDate(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function normalizeSynopsisDate(raw?: string | null): string {
  const s = String(raw || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  return getTodayIstDate();
}

function normalizeTitleKey(title: string): string {
  return String(title || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

interface SynopsisLocalStore {
  synopses: DailyCaSynopsis[];
  sections: CaSynopsisSection[];
  topics: CaSynopsisTopic[];
}

function buildInitialSeedStore(): SynopsisLocalStore {
  const today = getTodayIstDate();
  const nowIso = new Date().toISOString();
  const synId = `syn-${today}`;
  const secCommonId = `sec-${today}-common`;
  const secKeyId = `sec-${today}-key`;

  const curated = getDailyCurrentAffairsCollection(today).topics;
  const dbCapsules = (db.get().currentAffairs || []).filter((c) => c.isPublished !== false);

  const topics: CaSynopsisTopic[] = [];
  let keyOrder = 1;

  // Map published DB capsules for today (or latest curated topic 1 into Common News if matching)
  const usedIds = new Set<string>();
  const usedTitles = new Set<string>();

  if (curated.length > 0) {
    const first = curated[0];
    usedIds.add(first.id);
    usedTitles.add(normalizeTitleKey(first.topicName));
    topics.push({
      id: `top-${today}-common-1`,
      sectionId: secCommonId,
      articleId: first.id,
      topicTitle: first.topicName,
      originalSource: first.source || 'The Hindu',
      gsPaper: first.paperName || 'GS-2',
      subject: first.subjectName || 'Polity & Governance',
      displayOrder: 1,
      status: 'published',
      createdAt: nowIso,
      updatedAt: nowIso,
    });
  }

  for (const item of curated.slice(1)) {
    const key = normalizeTitleKey(item.topicName);
    if (usedIds.has(item.id) || usedTitles.has(key)) continue;
    usedIds.add(item.id);
    usedTitles.add(key);
    topics.push({
      id: `top-${today}-key-${keyOrder}`,
      sectionId: secKeyId,
      articleId: item.id,
      topicTitle: item.topicName,
      originalSource: item.source || 'The Hindu',
      gsPaper: item.paperName || 'GS-3',
      subject: item.subjectName || 'Economy & Environment',
      displayOrder: keyOrder++,
      status: 'published',
      createdAt: nowIso,
      updatedAt: nowIso,
    });
  }

  for (const cap of dbCapsules.filter((c) => c.date === today)) {
    const key = normalizeTitleKey(cap.title);
    if (usedIds.has(cap.id) || usedTitles.has(key)) continue;
    usedIds.add(cap.id);
    usedTitles.add(key);
    topics.push({
      id: `top-${today}-key-${keyOrder}`,
      sectionId: secKeyId,
      articleId: cap.id,
      topicTitle: cap.title,
      originalSource: cap.source || 'The Hindu',
      gsPaper: cap.gsPaper || 'GS-2',
      subject: cap.subject || 'Polity & Governance',
      displayOrder: keyOrder++,
      status: 'published',
      createdAt: nowIso,
      updatedAt: nowIso,
    });
  }

  const publishedCount = topics.filter((t) => t.status === 'published').length;

  return {
    synopses: [
      {
        id: synId,
        synopsisDate: today,
        title: "Today's CA Synopsis",
        status: 'published',
        totalTopics: publishedCount,
        scheduledFor: null,
        createdAt: nowIso,
        updatedAt: nowIso,
        publishedAt: nowIso,
      },
    ],
    sections: [
      { id: secCommonId, synopsisId: synId, sectionType: 'common_news', displayOrder: 1 },
      { id: secKeyId, synopsisId: synId, sectionType: 'key_topics', displayOrder: 2 },
    ],
    topics,
  };
}

function readLocalStore(): SynopsisLocalStore {
  try {
    if (fs.existsSync(SYNOPSIS_LOCAL_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(SYNOPSIS_LOCAL_FILE, 'utf-8'));
      if (Array.isArray(parsed?.synopses)) {
        return {
          synopses: parsed.synopses,
          sections: Array.isArray(parsed.sections) ? parsed.sections : [],
          topics: Array.isArray(parsed.topics) ? parsed.topics : [],
        };
      }
    }
  } catch {
    // fallback to fresh seed
  }
  const seeded = buildInitialSeedStore();
  writeLocalStore(seeded);
  return seeded;
}

function writeLocalStore(store: SynopsisLocalStore): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${SYNOPSIS_LOCAL_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(store, null, 2), 'utf-8');
  fs.renameSync(tmp, SYNOPSIS_LOCAL_FILE);
}

let pgSchemaReady = false;

async function ensureSynopsisPgSchema(): Promise<void> {
  if (!isPostgresEnabled() || pgSchemaReady) return;
  const p = getPool();
  await p.query(`
    CREATE TABLE IF NOT EXISTS daily_ca_synopsis (
      id TEXT PRIMARY KEY,
      synopsis_date TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL DEFAULT 'Today''s CA Synopsis',
      status TEXT NOT NULL DEFAULT 'draft',
      total_topics INTEGER NOT NULL DEFAULT 0,
      scheduled_for TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      published_at TIMESTAMPTZ
    );
    CREATE TABLE IF NOT EXISTS ca_synopsis_sections (
      id TEXT PRIMARY KEY,
      synopsis_id TEXT NOT NULL REFERENCES daily_ca_synopsis(id) ON DELETE CASCADE,
      section_type TEXT NOT NULL,
      display_order INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS ca_synopsis_topics (
      id TEXT PRIMARY KEY,
      section_id TEXT NOT NULL REFERENCES ca_synopsis_sections(id) ON DELETE CASCADE,
      article_id TEXT,
      topic_title TEXT NOT NULL,
      original_source TEXT NOT NULL DEFAULT 'The Hindu',
      gs_paper TEXT NOT NULL DEFAULT 'GS-2',
      subject TEXT NOT NULL DEFAULT 'General Studies',
      display_order INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'draft',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_daily_ca_synopsis_date ON daily_ca_synopsis(synopsis_date);
    CREATE INDEX IF NOT EXISTS idx_ca_synopsis_topics_section ON ca_synopsis_topics(section_id, display_order);
    CREATE INDEX IF NOT EXISTS idx_ca_synopsis_topics_article ON ca_synopsis_topics(article_id);
  `);

  const cntRes = await p.query('SELECT COUNT(*)::int AS cnt FROM daily_ca_synopsis');
  if ((cntRes.rows[0]?.cnt || 0) === 0) {
    const seed = buildInitialSeedStore();
    await persistFullSynopsisPg(seed.synopses[0], seed.sections, seed.topics);
  }
  pgSchemaReady = true;
}

async function persistFullSynopsisPg(
  synopsis: DailyCaSynopsis,
  sections: CaSynopsisSection[],
  topics: CaSynopsisTopic[]
): Promise<void> {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    await client.query(
      `INSERT INTO daily_ca_synopsis (id, synopsis_date, title, status, total_topics, scheduled_for, created_at, updated_at, published_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       ON CONFLICT (id) DO UPDATE SET
         synopsis_date=EXCLUDED.synopsis_date,
         title=EXCLUDED.title,
         status=EXCLUDED.status,
         total_topics=EXCLUDED.total_topics,
         scheduled_for=EXCLUDED.scheduled_for,
         updated_at=EXCLUDED.updated_at,
         published_at=EXCLUDED.published_at`,
      [
        synopsis.id,
        synopsis.synopsisDate,
        synopsis.title,
        synopsis.status,
        synopsis.totalTopics,
        synopsis.scheduledFor || null,
        synopsis.createdAt,
        synopsis.updatedAt,
        synopsis.publishedAt || null,
      ]
    );

    await client.query('DELETE FROM ca_synopsis_sections WHERE synopsis_id = $1', [synopsis.id]);
    for (const sec of sections) {
      await client.query(
        `INSERT INTO ca_synopsis_sections (id, synopsis_id, section_type, display_order)
         VALUES ($1,$2,$3,$4)`,
        [sec.id, synopsis.id, sec.sectionType, sec.displayOrder]
      );
    }

    for (const top of topics) {
      await client.query(
        `INSERT INTO ca_synopsis_topics (
          id, section_id, article_id, topic_title, original_source, gs_paper, subject,
          display_order, status, created_at, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
        [
          top.id,
          top.sectionId,
          top.articleId || null,
          top.topicTitle,
          top.originalSource || 'The Hindu',
          top.gsPaper || 'GS-2',
          top.subject || 'General Studies',
          top.displayOrder,
          top.status,
          top.createdAt,
          top.updatedAt,
        ]
      );
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

async function loadAllStore(): Promise<SynopsisLocalStore> {
  if (!isPostgresEnabled()) {
    return readLocalStore();
  }
  await ensureSynopsisPgSchema();
  const p = getPool();
  const [synRes, secRes, topRes] = await Promise.all([
    p.query('SELECT * FROM daily_ca_synopsis ORDER BY synopsis_date DESC'),
    p.query('SELECT * FROM ca_synopsis_sections ORDER BY display_order ASC'),
    p.query('SELECT * FROM ca_synopsis_topics ORDER BY display_order ASC, created_at ASC'),
  ]);
  return {
    synopses: synRes.rows.map((r) => ({
      id: r.id,
      synopsisDate: r.synopsis_date,
      title: r.title || "Today's CA Synopsis",
      status: (r.status || 'draft') as CaSynopsisStatus,
      totalTopics: Number(r.total_topics || 0),
      scheduledFor: r.scheduled_for ? new Date(r.scheduled_for).toISOString() : null,
      createdAt: new Date(r.created_at).toISOString(),
      updatedAt: new Date(r.updated_at).toISOString(),
      publishedAt: r.published_at ? new Date(r.published_at).toISOString() : null,
    })),
    sections: secRes.rows.map((r) => ({
      id: r.id,
      synopsisId: r.synopsis_id,
      sectionType: r.section_type as CaSynopsisSectionType,
      displayOrder: Number(r.display_order || 1),
    })),
    topics: topRes.rows.map((r) => ({
      id: r.id,
      sectionId: r.section_id,
      articleId: r.article_id || null,
      topicTitle: r.topic_title,
      originalSource: r.original_source || 'The Hindu',
      gsPaper: r.gs_paper || 'GS-2',
      subject: r.subject || 'General Studies',
      displayOrder: Number(r.display_order || 1),
      status: (r.status || 'draft') as CaSynopsisTopicStatus,
      createdAt: new Date(r.created_at).toISOString(),
      updatedAt: new Date(r.updated_at).toISOString(),
    })),
  };
}

async function promoteScheduledSynopsesIfDue(store: SynopsisLocalStore): Promise<SynopsisLocalStore> {
  const nowMs = Date.now();
  const due = store.synopses.filter(
    (s) => s.status === 'scheduled' && s.scheduledFor && Date.parse(s.scheduledFor) <= nowMs
  );
  if (due.length === 0) return store;

  const nowIso = new Date().toISOString();
  for (const s of due) {
    s.status = 'published';
    s.publishedAt = s.publishedAt || nowIso;
    s.updatedAt = nowIso;
    if (isPostgresEnabled()) {
      await getPool().query(
        `UPDATE daily_ca_synopsis SET status='published', published_at=COALESCE(published_at, NOW()), updated_at=NOW() WHERE id=$1`,
        [s.id]
      );
    }
  }
  if (!isPostgresEnabled()) {
    writeLocalStore(store);
  }
  return store;
}

async function getPendingAiArticlesCount(): Promise<{ count: number; candidates: CaEligibleArticleCandidate[] }> {
  const existingDbCapsules = db.get().currentAffairs || [];
  const candidates: CaEligibleArticleCandidate[] = [];
  const seenIds = new Set<string>();

  for (const c of existingDbCapsules) {
    seenIds.add(c.id);
    const isPub = c.isPublished !== false;
    candidates.push({
      articleId: c.id,
      title: c.title,
      date: c.date,
      gsPaper: c.gsPaper || 'GS-2',
      subject: c.subject || 'General Studies',
      source: c.source || 'The Hindu',
      approvalState: isPub ? 'Published' : 'Pending Approval',
      isEligibleForSynopsis: isPub,
    });
  }

  let pendingCount = existingDbCapsules.filter((c) => c.isPublished === false).length;

  try {
    if (isPostgresEnabled()) {
      const res = await getPool().query(
        `SELECT id, title, gs_paper, subject, target_date, approval_status, published_capsule_id
         FROM ca_generated_articles
         ORDER BY created_at DESC LIMIT 120`
      );
      for (const r of res.rows) {
        if (r.approval_status === 'Pending Approval' || r.approval_status === 'Revision Requested') {
          pendingCount += 1;
        }
        if (r.approval_status === 'Approved' && !r.published_capsule_id && !seenIds.has(r.id)) {
          seenIds.add(r.id);
          candidates.push({
            articleId: r.id,
            title: r.title,
            date: r.target_date,
            gsPaper: r.gs_paper || 'GS-2',
            subject: r.subject || 'General Studies',
            source: 'Verified UPSC Sources',
            approvalState: 'Approved',
            isEligibleForSynopsis: true,
          });
        }
      }
    } else {
      const caFile = path.join(DATA_DIR, 'ca_intelligence_local.json');
      if (fs.existsSync(caFile)) {
        const parsed = JSON.parse(fs.readFileSync(caFile, 'utf-8'));
        const arts = Array.isArray(parsed?.articles) ? parsed.articles : [];
        for (const a of arts) {
          if (a.approvalStatus === 'Pending Approval' || a.approvalStatus === 'Revision Requested') {
            pendingCount += 1;
          }
          if (a.approvalStatus === 'Approved' && !a.publishedCapsuleId && !seenIds.has(a.id)) {
            seenIds.add(a.id);
            candidates.push({
              articleId: a.id,
              title: a.title,
              date: a.targetDate,
              gsPaper: a.gsPaper || 'GS-2',
              subject: a.subject || 'General Studies',
              source: 'Verified UPSC Sources',
              approvalState: 'Approved',
              isEligibleForSynopsis: true,
            });
          }
        }
      }
    }
  } catch {
    // Non-fatal if CA Intel workspace has not been initialized yet
  }

  return { count: pendingCount, candidates };
}

function buildSectionViews(
  synopsis: DailyCaSynopsis,
  sections: CaSynopsisSection[],
  allTopics: CaSynopsisTopic[],
  validArticleIds: Set<string>,
  pendingApprovalCount: number
): DailyCaSynopsisDetail {
  const commonSec = sections.find((s) => s.synopsisId === synopsis.id && s.sectionType === 'common_news') || {
    id: `sec-${synopsis.synopsisDate}-common`,
    synopsisId: synopsis.id,
    sectionType: 'common_news' as const,
    displayOrder: 1,
  };
  const keySec = sections.find((s) => s.synopsisId === synopsis.id && s.sectionType === 'key_topics') || {
    id: `sec-${synopsis.synopsisDate}-key`,
    synopsisId: synopsis.id,
    sectionType: 'key_topics' as const,
    displayOrder: 2,
  };

  const annotate = (t: CaSynopsisTopic): CaSynopsisTopic => ({
    ...t,
    articleMissing: Boolean(t.articleId && !validArticleIds.has(t.articleId)),
  });

  const commonNews = allTopics
    .filter((t) => t.sectionId === commonSec.id)
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map(annotate);
  const keyTopics = allTopics
    .filter((t) => t.sectionId === keySec.id)
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map(annotate);

  const combined = [...commonNews, ...keyTopics];
  const publishedTopics = combined.filter((t) => t.status === 'published').length;
  const draftTopics = combined.filter((t) => t.status === 'draft').length;
  const pendingInTopics = combined.filter((t) => t.status === 'pending_approval').length;

  return {
    synopsis: {
      ...synopsis,
      totalTopics: publishedTopics > 0 ? publishedTopics : combined.length,
    },
    sections: [commonSec, keySec],
    commonNews,
    keyTopics,
    metrics: {
      synopsisDate: synopsis.synopsisDate,
      totalCommonNews: commonNews.length,
      totalKeyTopics: keyTopics.length,
      publishedTopics,
      draftTopics,
      pendingApproval: pendingApprovalCount + pendingInTopics,
      lastUpdated: synopsis.updatedAt || null,
    },
  };
}

function collectValidArticleIds(dateStr: string): Set<string> {
  const ids = new Set<string>();
  for (const c of db.get().currentAffairs || []) {
    if (c.isPublished !== false) ids.add(c.id);
  }
  for (const t of getDailyCurrentAffairsCollection(dateStr).topics) {
    ids.add(t.id);
  }
  return ids;
}

export async function getPublishedSynopsisForDate(rawDate?: string): Promise<StudentCaSynopsisPayload> {
  const targetDate = normalizeSynopsisDate(rawDate);
  const store = await promoteScheduledSynopsesIfDue(await loadAllStore());

  const availableDates = store.synopses
    .filter((s) => s.status === 'published')
    .map((s) => s.synopsisDate)
    .sort((a, b) => b.localeCompare(a));

  const syn = store.synopses.find((s) => s.synopsisDate === targetDate && s.status === 'published') || null;
  if (!syn) {
    return {
      synopsis: null,
      commonNews: [],
      keyTopics: [],
      totalTopics: 0,
      selectedDate: targetDate,
      availableDates,
    };
  }

  const validIds = collectValidArticleIds(targetDate);
  const secCommon = store.sections.find((s) => s.synopsisId === syn.id && s.sectionType === 'common_news');
  const secKey = store.sections.find((s) => s.synopsisId === syn.id && s.sectionType === 'key_topics');

  const stripSource = (t: CaSynopsisTopic): Omit<CaSynopsisTopic, 'originalSource'> => {
    const { originalSource: _ignored, ...rest } = t;
    return {
      ...rest,
      articleMissing: Boolean(t.articleId && !validIds.has(t.articleId)),
    };
  };

  const commonNews = (secCommon
    ? store.topics.filter((t) => t.sectionId === secCommon.id && t.status === 'published')
    : []
  )
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map(stripSource);

  const keyTopics = (secKey
    ? store.topics.filter((t) => t.sectionId === secKey.id && t.status === 'published')
    : []
  )
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map(stripSource);

  const totalTopics = commonNews.length + keyTopics.length;

  return {
    synopsis: { ...syn, totalTopics },
    commonNews,
    keyTopics,
    totalTopics,
    selectedDate: targetDate,
    availableDates,
  };
}

export async function getAdminSynopsisDashboard(rawDate?: string): Promise<{
  detail: DailyCaSynopsisDetail;
  allSynopses: DailyCaSynopsis[];
  eligibleArticles: CaEligibleArticleCandidate[];
}> {
  const targetDate = normalizeSynopsisDate(rawDate);
  const store = await promoteScheduledSynopsesIfDue(await loadAllStore());
  const { count: pendingCount, candidates } = await getPendingAiArticlesCount();

  // Also include curated articles for targetDate so Admin can link them easily
  const curated = getDailyCurrentAffairsCollection(targetDate).topics;
  const candidateIds = new Set(candidates.map((c) => c.articleId));
  for (const t of curated) {
    if (!candidateIds.has(t.id)) {
      candidates.push({
        articleId: t.id,
        title: t.topicName,
        date: t.date,
        gsPaper: t.paperName || 'GS-2',
        subject: t.subjectName || 'General Studies',
        source: t.source || 'The Hindu',
        approvalState: 'Published',
        isEligibleForSynopsis: true,
      });
    }
  }

  let syn = store.synopses.find((s) => s.synopsisDate === targetDate);
  let sections = store.sections;
  let topics = store.topics;

  if (!syn) {
    const nowIso = new Date().toISOString();
    const synId = `syn-${targetDate}`;
    syn = {
      id: synId,
      synopsisDate: targetDate,
      title: "Today's CA Synopsis",
      status: 'draft',
      totalTopics: 0,
      scheduledFor: null,
      createdAt: nowIso,
      updatedAt: nowIso,
      publishedAt: null,
    };
    sections = [
      ...sections,
      { id: `sec-${targetDate}-common`, synopsisId: synId, sectionType: 'common_news', displayOrder: 1 },
      { id: `sec-${targetDate}-key`, synopsisId: synId, sectionType: 'key_topics', displayOrder: 2 },
    ];
  }

  const validIds = collectValidArticleIds(targetDate);
  const detail = buildSectionViews(syn, sections, topics, validIds, pendingCount);

  return {
    detail,
    allSynopses: store.synopses.sort((a, b) => b.synopsisDate.localeCompare(a.synopsisDate)),
    eligibleArticles: candidates.sort((a, b) => (b.date || '').localeCompare(a.date || '')),
  };
}

export async function listAllSynopses(): Promise<DailyCaSynopsis[]> {
  const store = await promoteScheduledSynopsesIfDue(await loadAllStore());
  return store.synopses.sort((a, b) => b.synopsisDate.localeCompare(a.synopsisDate));
}

export async function upsertAdminSynopsis(input: {
  synopsisDate: string;
  title?: string;
  status?: CaSynopsisStatus;
  scheduledFor?: string | null;
  commonNews?: Array<Partial<CaSynopsisTopic>>;
  keyTopics?: Array<Partial<CaSynopsisTopic>>;
}): Promise<DailyCaSynopsisDetail> {
  const targetDate = normalizeSynopsisDate(input.synopsisDate);
  const store = await loadAllStore();
  const nowIso = new Date().toISOString();

  const existingSyn = store.synopses.find((s) => s.synopsisDate === targetDate);
  const synId = existingSyn?.id || `syn-${targetDate}`;

  const secCommon = store.sections.find((s) => s.synopsisId === synId && s.sectionType === 'common_news') || {
    id: `sec-${targetDate}-common`,
    synopsisId: synId,
    sectionType: 'common_news' as const,
    displayOrder: 1,
  };
  const secKey = store.sections.find((s) => s.synopsisId === synId && s.sectionType === 'key_topics') || {
    id: `sec-${targetDate}-key`,
    synopsisId: synId,
    sectionType: 'key_topics' as const,
    displayOrder: 2,
  };

  const validIds = collectValidArticleIds(targetDate);

  const normalizeTopicList = (
    list: Array<Partial<CaSynopsisTopic>>,
    sectionId: string
  ): CaSynopsisTopic[] =>
    list
      .filter((item) => String(item.topicTitle || '').trim().length > 0)
      .map((item, idx) => {
        const cleanArticleId = item.articleId && String(item.articleId).trim() ? String(item.articleId).trim() : null;
        return {
          id: item.id || `top-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
          sectionId,
          articleId: cleanArticleId,
          topicTitle: String(item.topicTitle).trim(),
          originalSource: String(item.originalSource || 'The Hindu').trim(),
          gsPaper: String(item.gsPaper || 'GS-2').trim(),
          subject: String(item.subject || 'General Studies').trim(),
          displayOrder: idx + 1,
          status: (item.status || 'published') as CaSynopsisTopicStatus,
          articleMissing: Boolean(cleanArticleId && !validIds.has(cleanArticleId)),
          createdAt: item.createdAt || nowIso,
          updatedAt: nowIso,
        };
      });

  const nextCommon = normalizeTopicList(
    input.commonNews ??
      store.topics.filter((t) => t.sectionId === secCommon.id).sort((a, b) => a.displayOrder - b.displayOrder),
    secCommon.id
  );
  const nextKey = normalizeTopicList(
    input.keyTopics ??
      store.topics.filter((t) => t.sectionId === secKey.id).sort((a, b) => a.displayOrder - b.displayOrder),
    secKey.id
  );

  const nextStatus: CaSynopsisStatus = input.status || existingSyn?.status || 'draft';
  const publishedCount = [...nextCommon, ...nextKey].filter((t) => t.status === 'published').length;

  const updatedSyn: DailyCaSynopsis = {
    id: synId,
    synopsisDate: targetDate,
    title: String(input.title || existingSyn?.title || "Today's CA Synopsis").trim(),
    status: nextStatus,
    totalTopics: publishedCount > 0 ? publishedCount : nextCommon.length + nextKey.length,
    scheduledFor: nextStatus === 'scheduled' ? input.scheduledFor || existingSyn?.scheduledFor || null : null,
    createdAt: existingSyn?.createdAt || nowIso,
    updatedAt: nowIso,
    publishedAt:
      nextStatus === 'published' ? existingSyn?.publishedAt || nowIso : existingSyn?.publishedAt || null,
  };

  if (isPostgresEnabled()) {
    await ensureSynopsisPgSchema();
    await persistFullSynopsisPg(updatedSyn, [secCommon, secKey], [...nextCommon, ...nextKey]);
  } else {
    store.synopses = [updatedSyn, ...store.synopses.filter((s) => s.id !== synId)];
    store.sections = [
      ...store.sections.filter((s) => s.synopsisId !== synId),
      secCommon,
      secKey,
    ];
    store.topics = [
      ...store.topics.filter((t) => t.sectionId !== secCommon.id && t.sectionId !== secKey.id),
      ...nextCommon,
      ...nextKey,
    ];
    writeLocalStore(store);
  }

  const { count: pendingCount } = await getPendingAiArticlesCount();
  return buildSectionViews(updatedSyn, [secCommon, secKey], [...nextCommon, ...nextKey], validIds, pendingCount);
}

export async function updateSynopsisStatus(
  id: string,
  status: CaSynopsisStatus,
  scheduledFor?: string | null
): Promise<DailyCaSynopsis | null> {
  const store = await loadAllStore();
  const syn = store.synopses.find((s) => s.id === id);
  if (!syn) return null;
  const nowIso = new Date().toISOString();
  syn.status = status;
  syn.updatedAt = nowIso;
  if (status === 'published' && !syn.publishedAt) syn.publishedAt = nowIso;
  if (status === 'scheduled') syn.scheduledFor = scheduledFor || null;
  else syn.scheduledFor = null;

  if (isPostgresEnabled()) {
    await getPool().query(
      `UPDATE daily_ca_synopsis SET status=$1, scheduled_for=$2, published_at=$3, updated_at=NOW() WHERE id=$4`,
      [syn.status, syn.scheduledFor, syn.publishedAt || null, syn.id]
    );
  } else {
    writeLocalStore(store);
  }
  return syn;
}

export async function removeDuplicateSynopsisTopics(id: string): Promise<{ removedCount: number; detail: DailyCaSynopsisDetail | null }> {
  const store = await loadAllStore();
  const syn = store.synopses.find((s) => s.id === id);
  if (!syn) return { removedCount: 0, detail: null };

  const secIds = store.sections.filter((s) => s.synopsisId === syn.id).map((s) => s.id);
  const synTopics = store.topics
    .filter((t) => secIds.includes(t.sectionId))
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const seenArticles = new Set<string>();
  const seenTitles = new Set<string>();
  const kept: CaSynopsisTopic[] = [];
  let removedCount = 0;

  for (const t of synTopics) {
    const tKey = normalizeTitleKey(t.topicTitle);
    const dupArticle = t.articleId ? seenArticles.has(t.articleId) : false;
    const dupTitle = seenTitles.has(tKey);
    if (dupArticle || dupTitle) {
      removedCount += 1;
      continue;
    }
    if (t.articleId) seenArticles.add(t.articleId);
    seenTitles.add(tKey);
    kept.push(t);
  }

  const secCommon = store.sections.find((s) => s.synopsisId === syn.id && s.sectionType === 'common_news');
  const secKey = store.sections.find((s) => s.synopsisId === syn.id && s.sectionType === 'key_topics');
  const detail = await upsertAdminSynopsis({
    synopsisDate: syn.synopsisDate,
    title: syn.title,
    status: syn.status,
    scheduledFor: syn.scheduledFor,
    commonNews: kept.filter((t) => t.sectionId === secCommon?.id),
    keyTopics: kept.filter((t) => t.sectionId === secKey?.id),
  });

  return { removedCount, detail };
}

export async function syncEligibleArticlesIntoSynopsis(dateStr: string): Promise<{
  addedCount: number;
  detail: DailyCaSynopsisDetail;
}> {
  const targetDate = normalizeSynopsisDate(dateStr);
  const { detail, eligibleArticles } = await getAdminSynopsisDashboard(targetDate);

  const matchingForDate = eligibleArticles.filter(
    (a) => a.isEligibleForSynopsis && (a.date === targetDate || !a.date)
  );
  const pool = matchingForDate.length > 0 ? matchingForDate : eligibleArticles.filter((a) => a.isEligibleForSynopsis);

  const existingArticleIds = new Set(
    [...detail.commonNews, ...detail.keyTopics].map((t) => t.articleId).filter(Boolean)
  );
  const existingTitles = new Set(
    [...detail.commonNews, ...detail.keyTopics].map((t) => normalizeTitleKey(t.topicTitle))
  );

  const nextKey = [...detail.keyTopics];
  const nowIso = new Date().toISOString();
  let addedCount = 0;

  for (const cand of pool) {
    const titleKey = normalizeTitleKey(cand.title);
    if (existingArticleIds.has(cand.articleId) || existingTitles.has(titleKey)) continue;
    existingArticleIds.add(cand.articleId);
    existingTitles.add(titleKey);
    nextKey.push({
      id: `top-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      sectionId: detail.sections[1].id,
      articleId: cand.articleId,
      topicTitle: cand.title,
      originalSource: cand.source || 'The Hindu',
      gsPaper: cand.gsPaper || 'GS-2',
      subject: cand.subject || 'General Studies',
      displayOrder: nextKey.length + 1,
      status: 'draft', // Explicitly enters review/draft so Admin verifies before publication
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    addedCount += 1;
  }

  const saved = await upsertAdminSynopsis({
    synopsisDate: targetDate,
    title: detail.synopsis.title,
    status: detail.synopsis.status,
    scheduledFor: detail.synopsis.scheduledFor,
    commonNews: detail.commonNews,
    keyTopics: nextKey,
  });

  return { addedCount, detail: saved };
}

export async function deleteSynopsisById(id: string): Promise<boolean> {
  if (isPostgresEnabled()) {
    await ensureSynopsisPgSchema();
    const res = await getPool().query('DELETE FROM daily_ca_synopsis WHERE id = $1', [id]);
    return (res.rowCount || 0) > 0;
  }
  const store = readLocalStore();
  const syn = store.synopses.find((s) => s.id === id);
  if (!syn) return false;
  const secIds = new Set(store.sections.filter((s) => s.synopsisId === id).map((s) => s.id));
  store.synopses = store.synopses.filter((s) => s.id !== id);
  store.sections = store.sections.filter((s) => s.synopsisId !== id);
  store.topics = store.topics.filter((t) => !secIds.has(t.sectionId));
  writeLocalStore(store);
  return true;
}

/** Sync linked synopsis topics whenever a Current Affairs article is updated or unpublished */
export async function syncSynopsisOnArticleUpsert(article: AdminNewsCapsule, enqueueIfPublished = false): Promise<void> {
  const store = await loadAllStore();
  const nowIso = new Date().toISOString();
  const isUnpublished = article.isPublished === false;
  let changed = false;

  for (const t of store.topics) {
    if (t.articleId === article.id) {
      t.topicTitle = article.title || t.topicTitle;
      t.gsPaper = article.gsPaper || t.gsPaper;
      t.subject = article.subject || t.subject;
      t.originalSource = article.source || t.originalSource;
      if (isUnpublished) {
        t.status = 'draft';
      }
      t.updatedAt = nowIso;
      changed = true;
    }
  }

  if (changed) {
    for (const syn of store.synopses) {
      const secIds = new Set(store.sections.filter((s) => s.synopsisId === syn.id).map((s) => s.id));
      const synTopics = store.topics.filter((t) => secIds.has(t.sectionId));
      syn.totalTopics = synTopics.filter((t) => t.status === 'published').length;
      syn.updatedAt = nowIso;
    }
    if (isPostgresEnabled()) {
      await getPool().query(
        `UPDATE ca_synopsis_topics SET topic_title=$1, gs_paper=$2, subject=$3, original_source=$4,
           status = CASE WHEN $5::boolean THEN 'draft' ELSE status END, updated_at=NOW()
         WHERE article_id=$6`,
        [
          article.title,
          article.gsPaper || 'GS-2',
          article.subject || 'General Studies',
          article.source || 'The Hindu',
          isUnpublished,
          article.id,
        ]
      );
      await getPool().query(
        `UPDATE daily_ca_synopsis s
         SET total_topics = COALESCE((
           SELECT COUNT(*)::int FROM ca_synopsis_topics t
           JOIN ca_synopsis_sections sec ON sec.id = t.section_id
           WHERE sec.synopsis_id = s.id AND t.status = 'published'
         ), 0), updated_at = NOW()`
      );
    } else {
      writeLocalStore(store);
    }
  }

  // If newly approved/published (e.g., from CA Agent approval), ensure available as draft in date's synopsis queue
  if (enqueueIfPublished && !isUnpublished && article.date) {
    const { detail } = await getAdminSynopsisDashboard(article.date);
    const alreadyExists = [...detail.commonNews, ...detail.keyTopics].some(
      (t) => t.articleId === article.id || normalizeTitleKey(t.topicTitle) === normalizeTitleKey(article.title)
    );
    if (!alreadyExists) {
      await upsertAdminSynopsis({
        synopsisDate: article.date,
        title: detail.synopsis.title,
        status: detail.synopsis.status,
        scheduledFor: detail.synopsis.scheduledFor,
        commonNews: detail.commonNews,
        keyTopics: [
          ...detail.keyTopics,
          {
            id: `top-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
            sectionId: detail.sections[1].id,
            articleId: article.id,
            topicTitle: article.title,
            originalSource: article.source || 'Verified UPSC Sources',
            gsPaper: article.gsPaper || 'GS-2',
            subject: article.subject || 'General Studies',
            displayOrder: detail.keyTopics.length + 1,
            status: 'draft', // Admin reviews & publishes explicitly
            createdAt: nowIso,
            updatedAt: nowIso,
          },
        ],
      });
    }
  }
}

/** Safely unlink/unpublish any synopsis topics pointing to a deleted Current Affairs article */
export async function syncSynopsisOnArticleDelete(articleId: string): Promise<void> {
  const store = await loadAllStore();
  const nowIso = new Date().toISOString();
  let changed = false;

  for (const t of store.topics) {
    if (t.articleId === articleId) {
      t.articleId = null;
      t.status = 'draft';
      t.updatedAt = nowIso;
      changed = true;
    }
  }

  if (!changed) return;

  for (const syn of store.synopses) {
    const secIds = new Set(store.sections.filter((s) => s.synopsisId === syn.id).map((s) => s.id));
    syn.totalTopics = store.topics.filter((t) => secIds.has(t.sectionId) && t.status === 'published').length;
    syn.updatedAt = nowIso;
  }

  if (isPostgresEnabled()) {
    await getPool().query(
      `UPDATE ca_synopsis_topics SET article_id=NULL, status='draft', updated_at=NOW() WHERE article_id=$1`,
      [articleId]
    );
    await getPool().query(
      `UPDATE daily_ca_synopsis s
       SET total_topics = COALESCE((
         SELECT COUNT(*)::int FROM ca_synopsis_topics t
         JOIN ca_synopsis_sections sec ON sec.id = t.section_id
         WHERE sec.synopsis_id = s.id AND t.status = 'published'
       ), 0), updated_at = NOW()`
    );
  } else {
    writeLocalStore(store);
  }
}
