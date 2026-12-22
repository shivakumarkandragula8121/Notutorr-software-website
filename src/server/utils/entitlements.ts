import { Request } from 'express';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { verifyStudentToken } from '../routes/studentAuthRouter';

export type ServerPlanTier = 'Free' | 'Basic' | 'Pro' | 'Premium';
export type ServerResourceType = 'video' | 'notes' | 'revision-notes' | 'pyqs' | 'mcqs';
export type ServerExamEntitlement = 'UPSC_CSE' | 'APPSC_GROUP_1' | 'TGPSC_GROUP_1' | 'COMBINED';

// DEVELOPMENT MODE FLAG: Set to `false` (or env DEV_UNLOCK_ALL_PAID_FEATURES=false) to re-enable paid subscription locks.
export const DEV_UNLOCK_ALL_PAID_FEATURES = process.env.DEV_UNLOCK_ALL_PAID_FEATURES !== 'false';
export type CmsAdminRole =
  | 'Super Admin'
  | 'Academic Manager'
  | 'Content Manager'
  | 'Finance Manager'
  | 'Technical Admin';

export const SERVER_PLAN_RANKS: Record<ServerPlanTier, number> = {
  Free: 0,
  Basic: 1,
  Pro: 2,
  Premium: 3,
};

export function normalizeServerPlanTier(rawPlan?: string | null): ServerPlanTier {
  if (!rawPlan) return 'Free';
  const lower = String(rawPlan).toLowerCase();
  if (lower.includes('premium') || lower.includes('officer')) return 'Premium';
  if (lower.includes('pro') || lower.includes('scholar')) return 'Pro';
  if (lower.includes('basic') || lower.includes('essential')) return 'Basic';
  return 'Free';
}

export function getServerPlanDisplayName(tier: ServerPlanTier): string {
  switch (tier) {
    case 'Basic':
      return 'Essential Plan';
    case 'Pro':
      return 'Pro Scholar Plan';
    case 'Premium':
      return 'Premium Officer Plan';
    case 'Free':
    default:
      return 'Free Plan';
  }
}

export function getDefaultAllowedPlansForResource(resourceType: ServerResourceType): ServerPlanTier[] {
  switch (resourceType) {
    case 'pyqs':
    case 'mcqs':
      return ['Basic', 'Pro', 'Premium'];
    case 'notes':
    case 'revision-notes':
      return ['Pro', 'Premium'];
    case 'video':
    default:
      return ['Premium'];
  }
}

export function getDefaultRequiredPlanForResource(resourceType: ServerResourceType): ServerPlanTier {
  switch (resourceType) {
    case 'pyqs':
    case 'mcqs':
      return 'Basic';
    case 'notes':
    case 'revision-notes':
      return 'Pro';
    case 'video':
    default:
      return 'Premium';
  }
}

export function getPlanBenefits(tier: ServerPlanTier): string[] {
  switch (tier) {
    case 'Basic':
      return [
        'Topic-wise Prelims PYQs with detailed explanations',
        'Topic-wise Mains PYQs with model answer frameworks',
        'Topic-wise Prelims MCQs with UPSC negative marking',
        'Topic-wise Mains answer practice prompts',
      ];
    case 'Pro':
      return [
        'Everything in Essential Plan (Topic PYQs & MCQs)',
        'Complete structured Study Materials & PDFs',
        'High-yield Quick Revision Notes & key facts',
        'Full Prelims & Mains Exam Simulators',
      ];
    case 'Premium':
      return [
        'Everything in Essential & Pro Scholar Plans',
        '24/7 AI Professor doubt-solving & Mains evaluation',
        'Weekly essay mock practice & structured feedback',
        'Officers Space elite community & live debates',
      ];
    case 'Free':
    default:
      return ['Daily Study Plan & Current Affairs'];
  }
}

export async function resolveStudentEntitlement(req: Request): Promise<{
  studentId: string;
  currentPlan: ServerPlanTier;
  currentPlanDisplay: string;
}> {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const session = token ? verifyStudentToken(token) : null;
  const studentId = session?.sub || 'aspirant-current';

  let rawPlan: string | null = null;

  if (isPostgresEnabled() && studentId && studentId !== 'aspirant-current') {
    try {
      const res = await getPool().query('SELECT plan, payload FROM aspirants WHERE id = $1 LIMIT 1', [studentId]);
      if (res.rows[0]) {
        rawPlan = res.rows[0].plan || res.rows[0].payload?.planName || 'Free';
      }
    } catch {
      // fallback
    }
  }

  if (DEV_UNLOCK_ALL_PAID_FEATURES) {
    return {
      studentId,
      currentPlan: 'Premium',
      currentPlanDisplay: getServerPlanDisplayName('Premium'),
    };
  }

  const currentPlan = normalizeServerPlanTier(rawPlan);
  return {
    studentId,
    currentPlan,
    currentPlanDisplay: getServerPlanDisplayName(currentPlan),
  };
}

export async function getDynamicPolicyMap(): Promise<Record<ServerResourceType, ServerPlanTier[]>> {
  const defaults: Record<ServerResourceType, ServerPlanTier[]> = {
    video: getDefaultAllowedPlansForResource('video'),
    notes: getDefaultAllowedPlansForResource('notes'),
    'revision-notes': getDefaultAllowedPlansForResource('revision-notes'),
    pyqs: getDefaultAllowedPlansForResource('pyqs'),
    mcqs: getDefaultAllowedPlansForResource('mcqs'),
  };

  if (!isPostgresEnabled()) return defaults;

  try {
    const res = await getPool().query('SELECT resource_type, allowed_plans FROM ls_resource_access_policies');
    for (const row of res.rows) {
      const rt = row.resource_type as ServerResourceType;
      if (Array.isArray(row.allowed_plans)) {
        defaults[rt] = row.allowed_plans.map((p: string) => normalizeServerPlanTier(p));
      }
    }
  } catch {
    // use defaults
  }
  return defaults;
}

export async function resolveAllowedPlansForResource(
  resourceType: ServerResourceType,
  chapterOrResourceId?: string,
  inlineAllowedPlans?: any
): Promise<ServerPlanTier[]> {
  if (Array.isArray(inlineAllowedPlans) && inlineAllowedPlans.length > 0) {
    return inlineAllowedPlans.map((p: string) => normalizeServerPlanTier(p));
  }

  if (isPostgresEnabled() && chapterOrResourceId) {
    try {
      const ov = await getPool().query(
        'SELECT allowed_plans FROM ls_resource_access_overrides WHERE resource_type = $1 AND resource_id = $2 LIMIT 1',
        [resourceType, chapterOrResourceId]
      );
      if (ov.rows[0] && Array.isArray(ov.rows[0].allowed_plans) && ov.rows[0].allowed_plans.length > 0) {
        return ov.rows[0].allowed_plans.map((p: string) => normalizeServerPlanTier(p));
      }
    } catch {
      // continue to global policy
    }
  }

  const policyMap = await getDynamicPolicyMap();
  return policyMap[resourceType] || getDefaultAllowedPlansForResource(resourceType);
}

export function evaluatePlanAccess(
  userPlan: ServerPlanTier,
  allowedPlans: ServerPlanTier[],
  resourceType: ServerResourceType
): {
  hasAccess: boolean;
  requiredPlan: ServerPlanTier;
  requiredPlanDisplay: string;
  benefits: string[];
} {
  const hasAccess = DEV_UNLOCK_ALL_PAID_FEATURES || allowedPlans.includes(userPlan);
  // Determine lowest-ranked plan in allowedPlans for contextual upgrade recommendation
  const sorted = [...allowedPlans].sort((a, b) => SERVER_PLAN_RANKS[a] - SERVER_PLAN_RANKS[b]);
  const requiredPlan = sorted[0] || getDefaultRequiredPlanForResource(resourceType);

  return {
    hasAccess,
    requiredPlan,
    requiredPlanDisplay: getServerPlanDisplayName(requiredPlan),
    benefits: getPlanBenefits(requiredPlan),
  };
}

export function checkCumulativeAccess(
  userPlan: ServerPlanTier,
  resourceType: ServerResourceType,
  overrideRequiredPlan?: string | null
): {
  hasAccess: boolean;
  requiredPlan: ServerPlanTier;
  requiredPlanDisplay: string;
  benefits: string[];
} {
  let requiredPlan = getDefaultRequiredPlanForResource(resourceType);
  if (overrideRequiredPlan) {
    const normalized = normalizeServerPlanTier(overrideRequiredPlan);
    if (String(overrideRequiredPlan).toLowerCase() === 'free') {
      requiredPlan = 'Free';
    } else if (normalized !== 'Free') {
      requiredPlan = normalized;
    }
  }

  const hasAccess = DEV_UNLOCK_ALL_PAID_FEATURES || SERVER_PLAN_RANKS[userPlan] >= SERVER_PLAN_RANKS[requiredPlan];
  return {
    hasAccess,
    requiredPlan,
    requiredPlanDisplay: getServerPlanDisplayName(requiredPlan),
    benefits: getPlanBenefits(requiredPlan),
  };
}

export type CmsCapability =
  | 'manage_hierarchy'
  | 'edit_content'
  | 'publish_content'
  | 'manage_policies'
  | 'manage_infra';

const ROLE_CAPABILITIES: Record<CmsAdminRole, CmsCapability[]> = {
  'Super Admin': ['manage_hierarchy', 'edit_content', 'publish_content', 'manage_policies', 'manage_infra'],
  'Academic Manager': ['manage_hierarchy', 'edit_content', 'publish_content'],
  'Content Manager': ['edit_content'],
  'Finance Manager': ['manage_policies'],
  'Technical Admin': ['manage_infra'],
};

export function getAdminRoleFromReq(req: Request): CmsAdminRole {
  const headerRole = String(req.headers['x-admin-role'] || '').trim() as CmsAdminRole;
  if (headerRole && ROLE_CAPABILITIES[headerRole]) return headerRole;
  return 'Super Admin';
}

export function hasCmsCapability(req: Request, cap: CmsCapability): boolean {
  const role = getAdminRoleFromReq(req);
  return ROLE_CAPABILITIES[role]?.includes(cap) ?? false;
}

export function checkExamWorkspaceAccess(
  userPlan: ServerPlanTier,
  examKey: ServerExamEntitlement,
  planAllowedExams?: ServerExamEntitlement[] | null
): {
  hasAccess: boolean;
  requiredExamKey: ServerExamEntitlement;
  userPlanDisplay: string;
} {
  const defaultAllowed: ServerExamEntitlement[] = [
    'UPSC_CSE',
    'APPSC_GROUP_1',
    'TGPSC_GROUP_1',
    'COMBINED',
  ];
  const allowed =
    Array.isArray(planAllowedExams) && planAllowedExams.length > 0
      ? planAllowedExams
      : defaultAllowed;
  const hasAccess = DEV_UNLOCK_ALL_PAID_FEATURES || allowed.includes(examKey);
  return {
    hasAccess,
    requiredExamKey: examKey,
    userPlanDisplay: getServerPlanDisplayName(userPlan),
  };
}

export async function recordAdminAudit(
  req: Request,
  action: string,
  entityType: string,
  entityId: string,
  details: Record<string, any> = {}
) {
  if (!isPostgresEnabled()) return;
  try {
    const adminUser = (req as any).adminUser || 'admin';
    const adminRole = getAdminRoleFromReq(req);
    await getPool().query(
      `INSERT INTO ls_admin_audit_logs (id, admin_user, admin_role, action, entity_type, entity_id, details)
       VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb)`,
      [
        `aud-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        adminUser,
        adminRole,
        action,
        entityType,
        entityId,
        JSON.stringify(details),
      ]
    );
  } catch {
    // non-fatal
  }
}
