import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { db } from '../database/db';
import { normalizeServerPlanTier, ServerPlanTier } from '../utils/entitlements';
import {
  DEFAULT_NOTEBOOK_PLANS,
  NotebookPlanConfigRow,
  NotebookPlanFeatureFlags,
} from './notebookSchema';
import { notebookLocalStore } from './notebookLocalFallback';

export interface NotebookUsageSnapshot {
  foldersCount: number;
  pagesCount: number;
  filesCount: number;
  linksCount: number;
  storageUsedBytes: number;
  failedUploadsCount: number;
  saveErrorsCount: number;
}

export interface NotebookQuotaBundle {
  tier: ServerPlanTier;
  plan: NotebookPlanConfigRow;
  usage: NotebookUsageSnapshot;
}

/**
 * Resolves the student's actual active plan from Postgres (`subscriptions` / `aspirants`) or local JSON fallback.
 * Intentional: enforces real plan quotas even if DEV_UNLOCK_ALL_PAID_FEATURES is enabled for other course previews.
 */
export async function resolveActualStudentPlanTier(userId: string): Promise<ServerPlanTier> {
  if (!userId || userId === 'aspirant-current') return 'Free';

  if (isPostgresEnabled()) {
    try {
      const p = getPool();
      const subRes = await p.query(
        'SELECT plan_tier, status, expiry_date FROM subscriptions WHERE user_id = $1 LIMIT 1',
        [userId]
      );
      const sub = subRes.rows[0];
      if (sub && sub.plan_tier) {
        const isExpired = sub.expiry_date && new Date(sub.expiry_date).getTime() < Date.now() - 86400000;
        const isInactive = sub.status && !['Active', 'Paid', 'Trial'].includes(String(sub.status));
        if (!isExpired && !isInactive) {
          return normalizeServerPlanTier(sub.plan_tier);
        }
        return 'Free';
      }

      const aspRes = await p.query(
        'SELECT plan, membership_status, payload FROM aspirants WHERE id = $1 LIMIT 1',
        [userId]
      );
      const asp = aspRes.rows[0];
      if (asp) {
        const raw = asp.plan || asp.payload?.membership?.plan || 'Free';
        const status = asp.membership_status || asp.payload?.membership?.status || 'Active';
        if (['Expired', 'Cancelled', 'Suspended'].includes(String(status))) {
          return 'Free';
        }
        return normalizeServerPlanTier(raw);
      }
    } catch {
      // fall through to local json
    }
  }

  try {
    const localAsp = (db.get().aspirants || []).find((a: any) => a.id === userId);
    if (localAsp?.membership?.plan) {
      return normalizeServerPlanTier(localAsp.membership.plan);
    }
  } catch {
    // ignore
  }

  return 'Free';
}

export async function getAllNotebookPlans(): Promise<NotebookPlanConfigRow[]> {
  if (!isPostgresEnabled()) {
    return notebookLocalStore.read((d) => d.plans || DEFAULT_NOTEBOOK_PLANS);
  }
  try {
    const res = await getPool().query('SELECT * FROM notebook_plans');
    if (res.rows.length === 0) return DEFAULT_NOTEBOOK_PLANS;
    const order: Record<string, number> = { Free: 0, Basic: 1, Pro: 2, Premium: 3 };
    return res.rows
      .map((r) => ({
        ...r,
        max_folders: Number(r.max_folders),
        max_pages: Number(r.max_pages),
        max_storage_bytes: Number(r.max_storage_bytes),
        max_files: Number(r.max_files),
        max_file_size_bytes: Number(r.max_file_size_bytes),
        max_video_links: Number(r.max_video_links),
      }))
      .sort((a, b) => (order[a.tier] ?? 9) - (order[b.tier] ?? 9));
  } catch {
    return DEFAULT_NOTEBOOK_PLANS;
  }
}

export async function getNotebookPlanConfig(tier: ServerPlanTier): Promise<NotebookPlanConfigRow> {
  const plans = await getAllNotebookPlans();
  return plans.find((p) => p.tier === tier) || DEFAULT_NOTEBOOK_PLANS[0];
}

export async function recalculateUserNotebookUsage(userId: string): Promise<NotebookUsageSnapshot> {
  if (!isPostgresEnabled()) {
    return notebookLocalStore.write((d) => {
      const foldersCount = d.folders.filter((f) => f.user_id === userId && !f.is_deleted).length;
      const pagesCount = d.documents.filter(
        (doc) => doc.user_id === userId && !doc.is_deleted && ['note', 'document', 'revision', 'docx'].includes(doc.doc_type)
      ).length;
      const userAtts = d.attachments.filter((a) => a.user_id === userId && !a.is_deleted);
      const filesCount = userAtts.length;
      const linksCount = d.links.filter((l) => l.user_id === userId && !l.is_deleted).length;
      const storageUsedBytes = userAtts.reduce((sum, a) => sum + Number(a.file_size_bytes || 0), 0);
      const prev = d.usageByUser[userId] || {
        user_id: userId,
        failed_uploads_count: 0,
        save_errors_count: 0,
        last_error_message: '',
      };
      d.usageByUser[userId] = {
        ...prev,
        user_id: userId,
        folders_count: foldersCount,
        pages_count: pagesCount,
        files_count: filesCount,
        links_count: linksCount,
        storage_used_bytes: storageUsedBytes,
        updated_at: new Date().toISOString(),
      };
      return {
        foldersCount,
        pagesCount,
        filesCount,
        linksCount,
        storageUsedBytes,
        failedUploadsCount: prev.failed_uploads_count || 0,
        saveErrorsCount: prev.save_errors_count || 0,
      };
    });
  }

  const p = getPool();
  const [fRes, pRes, aRes, lRes, uRes] = await Promise.all([
    p.query('SELECT COUNT(*)::int AS cnt FROM notebook_explorer_folders WHERE user_id = $1 AND is_deleted = FALSE', [userId]),
    p.query("SELECT COUNT(*)::int AS cnt FROM notebook_documents WHERE user_id = $1 AND is_deleted = FALSE AND doc_type IN ('note','document','revision','docx')", [userId]),
    p.query('SELECT COUNT(*)::int AS cnt, COALESCE(SUM(file_size_bytes),0)::bigint AS bytes FROM notebook_attachments WHERE user_id = $1 AND is_deleted = FALSE', [userId]),
    p.query('SELECT COUNT(*)::int AS cnt FROM notebook_links WHERE user_id = $1 AND is_deleted = FALSE', [userId]),
    p.query('SELECT failed_uploads_count, save_errors_count FROM notebook_usage WHERE user_id = $1 LIMIT 1', [userId]),
  ]);

  // Include legacy uploaded docs that don't have a row in notebook_attachments yet so storage tracking stays accurate
  const legacyRes = await p.query(
    "SELECT COUNT(*)::int AS cnt, COALESCE(SUM(file_size_bytes),0)::bigint AS bytes FROM notebook_documents WHERE user_id = $1 AND is_deleted = FALSE AND file_size_bytes > 0 AND (attachment_id IS NULL OR attachment_id = '')",
    [userId]
  );

  const foldersCount = Number(fRes.rows[0]?.cnt || 0);
  const pagesCount = Number(pRes.rows[0]?.cnt || 0);
  const filesCount = Number(aRes.rows[0]?.cnt || 0) + Number(legacyRes.rows[0]?.cnt || 0);
  const linksCount = Number(lRes.rows[0]?.cnt || 0);
  const storageUsedBytes = Number(aRes.rows[0]?.bytes || 0) + Number(legacyRes.rows[0]?.bytes || 0);
  const failedUploadsCount = Number(uRes.rows[0]?.failed_uploads_count || 0);
  const saveErrorsCount = Number(uRes.rows[0]?.save_errors_count || 0);

  await p.query(
    `INSERT INTO notebook_usage (
       user_id, folders_count, pages_count, files_count, links_count, storage_used_bytes, updated_at
     ) VALUES ($1,$2,$3,$4,$5,$6,NOW())
     ON CONFLICT (user_id) DO UPDATE SET
       folders_count = EXCLUDED.folders_count,
       pages_count = EXCLUDED.pages_count,
       files_count = EXCLUDED.files_count,
       links_count = EXCLUDED.links_count,
       storage_used_bytes = EXCLUDED.storage_used_bytes,
       updated_at = NOW()`,
    [userId, foldersCount, pagesCount, filesCount, linksCount, storageUsedBytes]
  );

  await p.query(
    `INSERT INTO notebook_workspaces (user_id, storage_used_bytes, updated_at)
     VALUES ($1,$2,NOW())
     ON CONFLICT (user_id) DO UPDATE SET storage_used_bytes = EXCLUDED.storage_used_bytes, updated_at = NOW()`,
    [userId, storageUsedBytes]
  );

  return {
    foldersCount,
    pagesCount,
    filesCount,
    linksCount,
    storageUsedBytes,
    failedUploadsCount,
    saveErrorsCount,
  };
}

export async function getUserNotebookQuotaBundle(userId: string): Promise<NotebookQuotaBundle> {
  const tier = await resolveActualStudentPlanTier(userId);
  const [plan, usage] = await Promise.all([
    getNotebookPlanConfig(tier),
    recalculateUserNotebookUsage(userId),
  ]);
  return { tier, plan, usage };
}

export function getRequiredTierForFeature(flag: keyof NotebookPlanFeatureFlags): ServerPlanTier {
  switch (flag) {
    case 'docxImport':
    case 'templates':
    case 'richTextFull':
      return 'Basic';
    case 'advancedSearch':
    case 'advancedTemplates':
    case 'aiAssistanceBasic':
      return 'Pro';
    case 'premiumTemplates':
    case 'aiAssistanceAdvanced':
      return 'Premium';
    default:
      return 'Basic';
  }
}

export function getNextUpgradeTier(currentTier: ServerPlanTier): ServerPlanTier {
  if (currentTier === 'Free') return 'Basic';
  if (currentTier === 'Basic') return 'Pro';
  return 'Premium';
}

export async function logNotebookError(
  userId: string,
  eventType: 'upload_failed' | 'save_failed' | 'quota_blocked',
  targetName: string,
  errorMessage: string
): Promise<void> {
  if (!isPostgresEnabled()) {
    notebookLocalStore.write((d) => {
      d.errorLogs.unshift({
        id: `nberr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        user_id: userId,
        event_type: eventType,
        target_name: targetName.slice(0, 180),
        error_message: errorMessage.slice(0, 500),
        created_at: new Date().toISOString(),
      });
      d.errorLogs = d.errorLogs.slice(0, 200);
      const prev = d.usageByUser[userId] || {
        user_id: userId,
        folders_count: 0,
        pages_count: 0,
        files_count: 0,
        links_count: 0,
        storage_used_bytes: 0,
        failed_uploads_count: 0,
        save_errors_count: 0,
        last_error_message: '',
        updated_at: new Date().toISOString(),
      };
      if (eventType === 'upload_failed') prev.failed_uploads_count += 1;
      if (eventType === 'save_failed') prev.save_errors_count += 1;
      prev.last_error_message = errorMessage.slice(0, 500);
      prev.updated_at = new Date().toISOString();
      d.usageByUser[userId] = prev;
    });
    return;
  }
  try {
    const p = getPool();
    await p.query(
      `INSERT INTO notebook_error_logs (id, user_id, event_type, target_name, error_message)
       VALUES ($1,$2,$3,$4,$5)`,
      [`nberr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, userId, eventType, targetName.slice(0, 180), errorMessage.slice(0, 500)]
    );
    if (eventType === 'upload_failed') {
      await p.query(
        `INSERT INTO notebook_usage (user_id, failed_uploads_count, last_error_message, updated_at)
         VALUES ($1, 1, $2, NOW())
         ON CONFLICT (user_id) DO UPDATE SET
           failed_uploads_count = notebook_usage.failed_uploads_count + 1,
           last_error_message = EXCLUDED.last_error_message,
           updated_at = NOW()`,
        [userId, errorMessage.slice(0, 500)]
      );
    } else if (eventType === 'save_failed') {
      await p.query(
        `INSERT INTO notebook_usage (user_id, save_errors_count, last_error_message, updated_at)
         VALUES ($1, 1, $2, NOW())
         ON CONFLICT (user_id) DO UPDATE SET
           save_errors_count = notebook_usage.save_errors_count + 1,
           last_error_message = EXCLUDED.last_error_message,
           updated_at = NOW()`,
        [userId, errorMessage.slice(0, 500)]
      );
    }
  } catch {
    // non-fatal monitoring
  }
}
