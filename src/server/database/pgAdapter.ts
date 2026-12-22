import { Pool } from 'pg';
import type { DatabaseSchema } from './db';

let pool: Pool | null = null;
let syncInFlight = false;
let syncPending = false;
let postgresReachable = false;

export function isPostgresConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

export function isPostgresEnabled(): boolean {
  return isPostgresConfigured() && postgresReachable;
}

export function isPostgresReachable(): boolean {
  return isPostgresEnabled();
}

export function setPostgresReachable(val: boolean): void {
  postgresReachable = val;
}

export function getPool(): Pool {
  if (!pool) {
    const connStr = process.env.DATABASE_URL || '';
    const isLocal = connStr.includes('localhost') || connStr.includes('127.0.0.1');
    pool = new Pool({
      connectionString: connStr,
      ssl: isLocal ? false : { rejectUnauthorized: false },
      // Hostinger spawns multiple Node worker processes; keep per-worker pool compact
      // so concurrent workers stay safely within Supabase pooler session/client limits.
      max: 3,
      idleTimeoutMillis: 15000,
      connectionTimeoutMillis: 10000,
    });
  }
  return pool;
}

async function switchToSupabaseIpv4PoolerIfApplicable(): Promise<boolean> {
  const connStr = process.env.DATABASE_URL || '';
  if (!connStr) return false;
  let parsed: URL;
  try {
    parsed = new URL(connStr);
  } catch {
    return false;
  }
  const match = parsed.hostname.match(/^db\.([a-z0-9-]+)\.supabase\.co$/i);
  if (!match) return false;
  const projectRef = match[1];
  const password = decodeURIComponent(parsed.password || '');
  const database = parsed.pathname.replace(/^\//, '') || 'postgres';

  const candidates = [
    process.env.SUPABASE_POOLER_HOST,
    'aws-1-ap-south-1.pooler.supabase.com',
    'aws-0-ap-south-1.pooler.supabase.com',
  ].filter((h): h is string => Boolean(h && h.trim()));

  for (const host of candidates) {
    // Prefer transaction pooler (6543) before session pooler (5432) so multi-worker
    // deployments never hit Supabase's 15-client session-mode cap.
    for (const port of [6543, 5432]) {
      const candidatePool = new Pool({
        host,
        port,
        user: `postgres.${projectRef}`,
        password,
        database,
        ssl: { rejectUnauthorized: false },
        max: 3,
        idleTimeoutMillis: 15000,
        connectionTimeoutMillis: 6000,
      });
      try {
        await candidatePool.query('SELECT 1');
        const oldPool = pool;
        pool = candidatePool;
        if (oldPool) oldPool.end().catch(() => {});
        postgresReachable = true;
        console.log(`🐘 Switched Supabase Postgres to IPv4 Pooler (${host}:${port})`);
        return true;
      } catch (poolErr: any) {
        console.warn(`[pgAdapter] Pooler candidate ${host}:${port} failed: ${poolErr?.code || ''} ${poolErr?.message || poolErr}`);
        await candidatePool.end().catch(() => {});
      }
    }
  }
  return false;
}

export async function loadDatabaseFromPostgres(fallback: DatabaseSchema): Promise<DatabaseSchema> {
  let p = getPool();
  try {
    await p.query('SELECT 1');
  } catch (err) {
    const switched = await switchToSupabaseIpv4PoolerIfApplicable();
    if (!switched) throw err;
    p = getPool();
  }
  const [
    aspirantsRes,
    caRes,
    pyqsRes,
    testsRes,
    notifRes,
    inquiriesRes,
    configsRes,
  ] = await Promise.all([
    p.query('SELECT profile_json FROM aspirants ORDER BY s_no ASC'),
    p.query('SELECT payload FROM current_affairs ORDER BY published_date DESC, serial_number DESC'),
    p.query('SELECT payload FROM pyqs ORDER BY year DESC, created_at DESC'),
    p.query('SELECT payload FROM test_series ORDER BY created_at DESC'),
    p.query('SELECT payload FROM notifications ORDER BY created_at DESC'),
    p.query('SELECT payload FROM website_inquiries ORDER BY created_at DESC'),
    p.query('SELECT key, value FROM app_configs'),
  ]);

  const configMap: Record<string, any> = {};
  for (const row of configsRes.rows) {
    configMap[row.key] = row.value;
  }

  const hydrated: any = {
    ...fallback,
    aspirants: aspirantsRes.rows.map((r) => r.profile_json),
    currentAffairs: caRes.rows.length > 0 ? caRes.rows.map((r) => r.payload) : fallback.currentAffairs,
    pyqs: pyqsRes.rows.map((r) => r.payload),
    testSeries: testsRes.rows.length > 0 ? testsRes.rows.map((r) => r.payload) : fallback.testSeries,
    notifications: notifRes.rows.length > 0 ? notifRes.rows.map((r) => r.payload) : fallback.notifications,
    websiteInquiries: inquiriesRes.rows.map((r) => r.payload),
    activeCandidateName: configMap.activeCandidateName || fallback.activeCandidateName,
    homeConfig: configMap.homeConfig ? { ...fallback.homeConfig, ...configMap.homeConfig } : fallback.homeConfig,
    pyqTaxonomy: configMap.pyqTaxonomy || fallback.pyqTaxonomy,
    testTaxonomy: configMap.testTaxonomy || fallback.testTaxonomy,
    softwareUpdateConfig: configMap.softwareUpdateConfig || fallback.softwareUpdateConfig,
    softwareFeedback: configMap.softwareFeedback || fallback.softwareFeedback,
  };

  if (configMap.websiteConfig) {
    hydrated.websiteConfig = configMap.websiteConfig;
  }
  if (configMap.adminPlatformConfig) {
    hydrated.adminPlatformConfig = configMap.adminPlatformConfig;
  }

  postgresReachable = true;
  return hydrated as DatabaseSchema;
}

async function runSync(data: any): Promise<void> {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');

    // Sync aspirants
    const aspirantIds = (data.aspirants || []).map((a: any) => a.id);
    if (aspirantIds.length > 0) {
      await client.query('DELETE FROM aspirants WHERE NOT (id = ANY($1::text[]))', [aspirantIds]);
    } else {
      await client.query('DELETE FROM aspirants');
    }
    for (const a of data.aspirants || []) {
      await client.query(
        `INSERT INTO aspirants (id, name, phone, email, avatar_url, plan, membership_status, billing_cycle, auto_subscription, account_status, target_year, optional_subject, mentorship_joined, profile_json, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb,NOW())
         ON CONFLICT (id) DO UPDATE SET
           name=EXCLUDED.name, phone=EXCLUDED.phone, email=EXCLUDED.email, avatar_url=EXCLUDED.avatar_url,
           plan=EXCLUDED.plan, membership_status=EXCLUDED.membership_status, billing_cycle=EXCLUDED.billing_cycle,
           auto_subscription=EXCLUDED.auto_subscription, account_status=EXCLUDED.account_status,
           target_year=EXCLUDED.target_year, optional_subject=EXCLUDED.optional_subject,
           mentorship_joined=EXCLUDED.mentorship_joined, profile_json=EXCLUDED.profile_json, updated_at=NOW()`,
        [
          a.id,
          a.name || '',
          a.phone || '',
          a.email || `${a.id}@notutorr.local`,
          a.avatarUrl || '',
          a.membership?.plan || 'Free',
          a.membership?.status || 'Active',
          a.membership?.billingCycle || 'Monthly',
          Boolean(a.membership?.autoSubscription),
          a.adminControls?.accountStatus || 'Active',
          Number(a.upscCseDetails?.targetYear || 2027),
          a.upscCseDetails?.optionalSubject || '',
          Boolean(a.personalMentorship?.hasJoined),
          JSON.stringify(a),
        ]
      );
    }

    // Sync current affairs (upsert-only so directly-ingested Supabase CA rows are never wiped by stale worker memory)
    for (const c of data.currentAffairs || []) {
      await client.query(
        `INSERT INTO current_affairs (id, serial_number, published_date, title, gs_paper, subject, source, is_published, payload)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           serial_number=EXCLUDED.serial_number, published_date=EXCLUDED.published_date, title=EXCLUDED.title,
           gs_paper=EXCLUDED.gs_paper, subject=EXCLUDED.subject, source=EXCLUDED.source,
           is_published=EXCLUDED.is_published, payload=EXCLUDED.payload`,
        [
          c.id,
          Number(c.serialNumber || 0),
          c.date || '2026-12-01',
          c.title || '',
          c.gsPaper || 'GS-2',
          c.subject || 'General',
          c.source || '',
          c.isPublished !== false,
          JSON.stringify(c),
        ]
      );
    }

    // Sync pyqs
    const pyqIds = (data.pyqs || []).map((p: any) => p.id);
    if (pyqIds.length > 0) {
      await client.query('DELETE FROM pyqs WHERE NOT (id = ANY($1::text[]))', [pyqIds]);
    } else {
      await client.query('DELETE FROM pyqs');
    }
    for (const p of data.pyqs || []) {
      await client.query(
        `INSERT INTO pyqs (id, year, category, prelims_type, paper, subject, topic, payload, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,NOW())
         ON CONFLICT (id) DO UPDATE SET
           year=EXCLUDED.year, category=EXCLUDED.category, prelims_type=EXCLUDED.prelims_type,
           paper=EXCLUDED.paper, subject=EXCLUDED.subject, topic=EXCLUDED.topic,
           payload=EXCLUDED.payload, updated_at=NOW()`,
        [
          p.id,
          Number(p.year || 2025),
          p.category || p.examType || 'Prelims',
          p.prelimsType || '',
          p.paper || '',
          p.subject || '',
          p.topic || '',
          JSON.stringify(p),
        ]
      );
    }

    // Sync test_series (upsert only — do not delete rows added directly in Supabase or other workers)
    for (const t of data.testSeries || []) {
      await client.query(
        `INSERT INTO test_series (id, category, prelims_type, year, title, is_live, payload)
         VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           category=EXCLUDED.category, prelims_type=EXCLUDED.prelims_type, year=EXCLUDED.year,
           title=EXCLUDED.title, is_live=EXCLUDED.is_live, payload=EXCLUDED.payload`,
        [
          t.id,
          t.category || 'Prelims',
          t.prelimsType || '',
          Number(t.year || 2026),
          t.title || '',
          t.isLive !== false,
          JSON.stringify(t),
        ]
      );
    }

    // Sync notifications
    const notifIds = (data.notifications || []).map((n: any) => n.id);
    if (notifIds.length > 0) {
      await client.query('DELETE FROM notifications WHERE NOT (id = ANY($1::text[]))', [notifIds]);
    } else {
      await client.query('DELETE FROM notifications');
    }
    for (const n of data.notifications || []) {
      await client.query(
        `INSERT INTO notifications (id, title, category, is_urgent, payload)
         VALUES ($1,$2,$3,$4,$5::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           title=EXCLUDED.title, category=EXCLUDED.category, is_urgent=EXCLUDED.is_urgent, payload=EXCLUDED.payload`,
        [n.id, n.title || '', n.category || 'General', Boolean(n.isUrgent), JSON.stringify(n)]
      );
    }

    // Sync website_inquiries
    const inquiryIds = (data.websiteInquiries || []).map((i: any) => i.id);
    if (inquiryIds.length > 0) {
      await client.query('DELETE FROM website_inquiries WHERE NOT (id = ANY($1::text[]))', [inquiryIds]);
    } else {
      await client.query('DELETE FROM website_inquiries');
    }
    for (const inq of data.websiteInquiries || []) {
      await client.query(
        `INSERT INTO website_inquiries (id, name, email, phone, inquiry_type, status, message, payload)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           name=EXCLUDED.name, email=EXCLUDED.email, phone=EXCLUDED.phone,
           inquiry_type=EXCLUDED.inquiry_type, status=EXCLUDED.status, message=EXCLUDED.message, payload=EXCLUDED.payload`,
        [
          inq.id,
          inq.name || '',
          inq.email || '',
          inq.phone || '',
          inq.inquiryType || inq.purpose || 'General',
          inq.status || 'pending',
          inq.message || '',
          JSON.stringify(inq),
        ]
      );
    }

    // Sync app_configs
    const configs: Record<string, any> = {
      activeCandidateName: data.activeCandidateName,
      homeConfig: data.homeConfig,
      pyqTaxonomy: data.pyqTaxonomy,
      testTaxonomy: data.testTaxonomy,
      softwareUpdateConfig: data.softwareUpdateConfig,
      softwareFeedback: data.softwareFeedback,
      websiteConfig: data.websiteConfig,
      adminPlatformConfig: data.adminPlatformConfig,
    };
    for (const [k, v] of Object.entries(configs)) {
      if (v !== undefined) {
        await client.query(
          `INSERT INTO app_configs (key, value, updated_at)
           VALUES ($1, $2::jsonb, NOW())
           ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=NOW()`,
          [k, JSON.stringify(v)]
        );
      }
    }

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('❌ Failed to sync database to Supabase PostgreSQL:', err);
  } finally {
    client.release();
  }
}

export function schedulePostgresSync(data: DatabaseSchema): void {
  if (!isPostgresEnabled()) return;
  if (syncInFlight) {
    syncPending = true;
    return;
  }
  syncInFlight = true;
  runSync(data).finally(() => {
    syncInFlight = false;
    if (syncPending) {
      syncPending = false;
      schedulePostgresSync(data);
    }
  });
}

export async function fetchWebsiteInquiriesFromPostgres(): Promise<any[]> {
  const res = await getPool().query('SELECT payload FROM website_inquiries ORDER BY created_at DESC');
  return res.rows.map((r) => r.payload);
}

export async function insertWebsiteInquiryInPostgres(inq: any): Promise<void> {
  await getPool().query(
    `INSERT INTO website_inquiries (id, name, email, phone, inquiry_type, status, message, payload, created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb, COALESCE($9::timestamptz, NOW()))
     ON CONFLICT (id) DO UPDATE SET
       name=EXCLUDED.name, email=EXCLUDED.email, phone=EXCLUDED.phone,
       inquiry_type=EXCLUDED.inquiry_type, status=EXCLUDED.status, message=EXCLUDED.message, payload=EXCLUDED.payload`,
    [
      inq.id,
      inq.name || '',
      inq.email || '',
      inq.phone || '',
      inq.inquiryType || inq.purpose || 'General',
      inq.status || 'pending',
      inq.message || '',
      JSON.stringify(inq),
      inq.submittedAt || inq.timestamp || null,
    ]
  );
}

export async function updateWebsiteInquiryStatusInPostgres(
  id: string,
  status: string,
  updatedAt: string
): Promise<any | null> {
  const existing = await getPool().query('SELECT payload FROM website_inquiries WHERE id = $1', [id]);
  if (existing.rows.length === 0) return null;
  const updatedPayload = {
    ...(existing.rows[0].payload || {}),
    status,
    updatedAt,
  };
  await getPool().query(
    `UPDATE website_inquiries SET status = $2, payload = $3::jsonb WHERE id = $1`,
    [id, status, JSON.stringify(updatedPayload)]
  );
  return updatedPayload;
}

export async function deleteWebsiteInquiryInPostgres(id: string): Promise<boolean> {
  const res = await getPool().query('DELETE FROM website_inquiries WHERE id = $1', [id]);
  return (res.rowCount ?? 0) > 0;
}
