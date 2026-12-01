import { Pool } from 'pg';
import type { DatabaseSchema } from './db';

let pool: Pool | null = null;
let syncInFlight = false;
let syncPending = false;

export function isPostgresEnabled(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

export function getPool(): Pool {
  if (!pool) {
    const connStr = process.env.DATABASE_URL || '';
    const isLocal = connStr.includes('localhost') || connStr.includes('127.0.0.1');
    pool = new Pool({
      connectionString: connStr,
      ssl: isLocal ? false : { rejectUnauthorized: false },
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });
  }
  return pool;
}

export async function loadDatabaseFromPostgres(fallback: DatabaseSchema): Promise<DatabaseSchema> {
  const client = await getPool().connect();
  try {
    const [
      aspirantsRes,
      caRes,
      pyqsRes,
      testsRes,
      notifRes,
      inquiriesRes,
      configsRes,
    ] = await Promise.all([
      client.query('SELECT profile_json FROM aspirants ORDER BY s_no ASC'),
      client.query('SELECT payload FROM current_affairs ORDER BY published_date DESC, serial_number DESC'),
      client.query('SELECT payload FROM pyqs ORDER BY year DESC, created_at DESC'),
      client.query('SELECT payload FROM test_series ORDER BY created_at DESC'),
      client.query('SELECT payload FROM notifications ORDER BY created_at DESC'),
      client.query('SELECT payload FROM website_inquiries ORDER BY created_at DESC'),
      client.query('SELECT key, value FROM app_configs'),
    ]);

    const configMap: Record<string, any> = {};
    for (const row of configsRes.rows) {
      configMap[row.key] = row.value;
    }

    const hydrated: any = {
      ...fallback,
      aspirants: aspirantsRes.rows.length > 0 ? aspirantsRes.rows.map((r) => r.profile_json) : fallback.aspirants,
      currentAffairs: caRes.rows.length > 0 ? caRes.rows.map((r) => r.payload) : fallback.currentAffairs,
      pyqs: pyqsRes.rows.length > 0 ? pyqsRes.rows.map((r) => r.payload) : fallback.pyqs,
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

    return hydrated as DatabaseSchema;
  } finally {
    client.release();
  }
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

    // Sync current affairs
    const caIds = (data.currentAffairs || []).map((c: any) => c.id);
    if (caIds.length > 0) {
      await client.query('DELETE FROM current_affairs WHERE NOT (id = ANY($1::text[]))', [caIds]);
    } else {
      await client.query('DELETE FROM current_affairs');
    }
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

    // Sync test_series
    const testIds = (data.testSeries || []).map((t: any) => t.id);
    if (testIds.length > 0) {
      await client.query('DELETE FROM test_series WHERE NOT (id = ANY($1::text[]))', [testIds]);
    } else {
      await client.query('DELETE FROM test_series');
    }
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
