/**
 * Single source of truth synchronizing subscription plans & pricing across:
 *   1. websiteConfig.pricing (Website PricingSection + public config)
 *   2. adminPlatformConfig.plans (Study Space UpgradePlanModal + MyProfileView + Admin Panel)
 *   3. homeConfig.subscriptionPlans (Legacy /home/plans API consumers)
 *   4. paymentsRouter (Razorpay order creation & verification)
 */

export type UnifiedPlanId = 'free' | 'basic' | 'pro' | 'premium';
export type WebsiteTierKey = 'free' | 'basic' | 'pro' | 'officer';

export interface UnifiedPlanRecord {
  id: UnifiedPlanId;
  name: string;
  monthlyPrice: number;
  annualPrice: number;
  tagline: string;
  badge?: string;
  includesPrefix?: string;
  highlighted?: boolean;
  features: string[];
  featuresHtml?: string;
  isLocked?: boolean;
  restrictedMessage?: string;
  allowedExams?: Array<'UPSC_CSE' | 'APPSC_GROUP_1' | 'TGPSC_GROUP_1' | 'COMBINED'>;
}

const PLAN_TO_WEB_KEY: Record<UnifiedPlanId, WebsiteTierKey> = {
  free: 'free',
  basic: 'basic',
  pro: 'pro',
  premium: 'officer',
};

const TIER_NAME_TO_ID: Record<string, UnifiedPlanId> = {
  free: 'free',
  basic: 'basic',
  essential: 'basic',
  pro: 'pro',
  premium: 'premium',
  officer: 'premium',
};

const DEFAULT_UNIFIED_PLANS: UnifiedPlanRecord[] = [
  {
    id: 'free',
    name: 'Free Plan',
    monthlyPrice: 0,
    annualPrice: 0,
    tagline: 'Start your UPSC journey with the right strategy, structure and resources.',
    badge: 'Free Forever',
    includesPrefix: '',
    highlighted: false,
    features: [
      'Free software download for Windows and macOS',
      'Personalised UPSC study plan',
      'Access to 15 years of UPSC Prelims & Mains Previous Year Questions (PYQs)',
      'Daily Current Affairs updates',
      'Complete UPSC preparation planning and strategy',
      'Notutorr’s 10-Month UPSC Roadmap to Crack UPSC',
      'Free customised study planner tailored to each aspirant’s daily schedule',
      'Access to the core Notutorr learning ecosystem',
    ],
  },
  {
    id: 'basic',
    name: 'Essential Plan',
    monthlyPrice: 149,
    annualPrice: 1428,
    tagline: 'Go beyond preparation. Build discipline, productivity and consistent performance.',
    badge: 'Self-Study',
    includesPrefix: 'Everything included in the Free Plan, plus:',
    highlighted: false,
    features: [
      'Smart Notebook – Organise and manage your study notes.',
      'Aspirant Performance – Monitor learning progress and performance.',
      'Habit Tracker – Build consistency and track daily habits.',
      'Skills Development – Develop and monitor essential personal and professional skills.',
      'Daily Planner – Organise daily tasks, priorities and activities.',
      'Personal Journal – Record reflections, thoughts and learning experiences.',
    ],
  },
  {
    id: 'pro',
    name: 'Pro Scholar',
    monthlyPrice: 499,
    annualPrice: 4788,
    tagline:
      'Complete UPSC Learning & Test Preparation Ecosystem. Prepare systematically. Practise consistently. Perform confidently.',
    badge: 'Most Popular',
    includesPrefix: 'Everything included in the Free and Essential Plans, plus:',
    highlighted: true,
    features: [
      'Learning Space – Complete UPSC learning space, comprehensive subject-wise study materials, structured revision notes & topic-wise resources.',
      'PYQ Practice – Topic-wise & subject-wise Previous Year Questions with exam-oriented question analysis.',
      'MCQ Practice – Topic-wise & subject-wise MCQ question banks and performance-based practice sessions.',
      'Comprehensive Test Series – Subject-wise, topic-wise, full-paper test series & Prelims mock examinations.',
      'Mock Test Programme – Full-length UPSC Prelims mock tests, exam-simulation practice & performance evaluation.',
      'Weekly Live Prelims Mock Tests – Real-time timed mock examinations & competitive performance assessment.',
    ],
  },
  {
    id: 'premium',
    name: 'Premium Officer',
    monthlyPrice: 999,
    annualPrice: 9588,
    tagline:
      'The Complete UPSC Preparation & Mentorship Ecosystem. Prepare Like an Aspirant. Think Like an Officer.',
    badge: 'Officer Standing',
    includesPrefix: 'Everything included in Free, Essential and Pro Scholar plans, plus:',
    highlighted: false,
    features: [
      '24/7 AI Professor – Round-the-clock AI doubt-solving, instant explanations & personalised UPSC academic assistance.',
      'Answer Writing Excellence – Regular UPSC Mains answer-writing sessions, structured improvement & evaluation feedback.',
      'Weekly Essay Mock Tests – Weekly contemporary & philosophical essay mocks with structuring guidance & feedback.',
      'Officers Space – Exclusive India-wide aspirant community for meaningful academic discussions, current affairs & strategy sharing.',
      'Focused Preparation Network – No endless scrolling or distractions; a dedicated space to connect, discuss, learn and grow together.',
    ],
  },
];

function clampDiscount(raw: unknown, fallback = 20): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(80, Math.max(0, Math.round(n)));
}

function sanitizeMoney(raw: unknown, fallback: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.round(n);
}

export function computeAnnualPrice(monthlyPrice: number, discountPct: number): number {
  if (monthlyPrice <= 0) return 0;
  return Math.max(1, Math.round(monthlyPrice * 12 * (1 - clampDiscount(discountPct) / 100)));
}

function normalizeFeaturesArray(raw: unknown, fallback: string[]): string[] {
  if (!Array.isArray(raw)) return [...fallback];
  const cleaned = raw.map((x) => String(x || '').trim()).filter(Boolean);
  return cleaned.length > 0 ? cleaned : [...fallback];
}

function buildWebsitePricingFromPlans(
  plans: UnifiedPlanRecord[],
  discountPct: number,
  existingPricing?: any
) {
  const out: Record<string, any> = {
    ...(existingPricing || {}),
    annualDiscountPercent: discountPct,
  };
  for (const plan of plans) {
    const webKey = PLAN_TO_WEB_KEY[plan.id];
    const prevWeb = existingPricing?.[webKey] || {};
    out[webKey] = {
      ...prevWeb,
      price: plan.monthlyPrice,
      annualPrice: plan.monthlyPrice === 0 ? 0 : plan.annualPrice,
      label: plan.name,
      tagline: plan.tagline,
      badge: plan.badge ?? '',
      includesPrefix: plan.includesPrefix ?? prevWeb.includesPrefix ?? '',
      features: [...plan.features],
      ...(plan.featuresHtml ? { featuresHtml: plan.featuresHtml } : {}),
    };
  }
  return out;
}

/**
 * Resolves the unified subscription catalog from existing DB state.
 * Prefers websiteConfig.pricing when pricing timestamps match or websiteConfig was updated
 * separately from older platform-config defaults, while keeping admin lock/highlight flags.
 */
export function resolveUnifiedPlans(data: any): {
  plans: UnifiedPlanRecord[];
  annualDiscountPercent: number;
  pricing: Record<string, any>;
} {
  const webPricing = data?.websiteConfig?.pricing || {};
  const adminPlans: any[] = Array.isArray(data?.adminPlatformConfig?.plans)
    ? data.adminPlatformConfig.plans
    : Array.isArray(data?.homeConfig?.subscriptionPlans)
    ? data.homeConfig.subscriptionPlans
    : [];

  const discountPct = clampDiscount(
    data?.adminPlatformConfig?.annualDiscountPercent ?? webPricing.annualDiscountPercent,
    20
  );

  const webTs = Date.parse(String(data?.websiteConfig?.pricingUpdatedAt || data?.websiteConfig?.updatedAt || '')) || 0;
  const adminTs = Date.parse(String(data?.adminPlatformConfig?._pricingUpdatedAt || '')) || 0;
  const preferAdmin = adminTs > webTs;

  const plans: UnifiedPlanRecord[] = DEFAULT_UNIFIED_PLANS.map((def) => {
    const webKey = PLAN_TO_WEB_KEY[def.id];
    const webTier = webPricing[webKey] || {};
    const adminTier = adminPlans.find((p: any) => p?.id === def.id) || {};

    const monthlySource = preferAdmin
      ? adminTier.monthlyPrice ?? webTier.price
      : webTier.price ?? adminTier.monthlyPrice;
    const monthlyPrice = sanitizeMoney(monthlySource, def.monthlyPrice);

    const annualSource = preferAdmin
      ? adminTier.annualPrice ?? webTier.annualPrice
      : webTier.annualPrice ?? adminTier.annualPrice;

    // Guard against stale annualPrice left over when only monthlyPrice changed earlier (e.g. ₹10/mo with ₹9588/yr)
    const fallbackAnnual = computeAnnualPrice(monthlyPrice, discountPct);
    const parsedAnnual = sanitizeMoney(annualSource, fallbackAnnual);
    const annualPrice =
      monthlyPrice === 0
        ? 0
        : parsedAnnual <= monthlyPrice * 12 && parsedAnnual > 0
        ? parsedAnnual
        : fallbackAnnual;

    const name = String(
      (preferAdmin ? adminTier.name : webTier.label) || adminTier.name || webTier.label || def.name
    ).trim();
    const tagline = String(
      (preferAdmin ? adminTier.tagline : webTier.tagline) ?? adminTier.tagline ?? webTier.tagline ?? def.tagline
    ).trim();
    const badge = (preferAdmin ? adminTier.badge : webTier.badge) ?? adminTier.badge ?? webTier.badge ?? def.badge;
    const includesPrefix =
      (preferAdmin ? adminTier.includesPrefix : webTier.includesPrefix) ??
      adminTier.includesPrefix ??
      webTier.includesPrefix ??
      def.includesPrefix;
    const features = normalizeFeaturesArray(
      preferAdmin ? adminTier.features ?? webTier.features : webTier.features ?? adminTier.features,
      def.features
    );
    const featuresHtml =
      (preferAdmin ? adminTier.featuresHtml : webTier.featuresHtml) ??
      adminTier.featuresHtml ??
      webTier.featuresHtml;

    return {
      id: def.id,
      name,
      monthlyPrice,
      annualPrice,
      tagline,
      badge: badge ? String(badge) : '',
      includesPrefix: includesPrefix ? String(includesPrefix) : '',
      highlighted: typeof adminTier.highlighted === 'boolean' ? adminTier.highlighted : def.highlighted,
      features,
      ...(featuresHtml ? { featuresHtml: String(featuresHtml) } : {}),
      isLocked: Boolean(adminTier.isLocked),
      ...(adminTier.restrictedMessage ? { restrictedMessage: String(adminTier.restrictedMessage) } : {}),
      allowedExams: Array.isArray(adminTier.allowedExams) && adminTier.allowedExams.length > 0
        ? adminTier.allowedExams
        : ['UPSC_CSE', 'APPSC_GROUP_1', 'TGPSC_GROUP_1', 'COMBINED'],
    };
  });

  return {
    plans,
    annualDiscountPercent: discountPct,
    pricing: buildWebsitePricingFromPlans(plans, discountPct, webPricing),
  };
}

/**
 * Applies unified plans or website pricing updates atomically into all backend stores:
 * websiteConfig.pricing, adminPlatformConfig.plans, and homeConfig.subscriptionPlans.
 */
export function applyUnifiedSubscriptionUpdate(
  draft: any,
  input: {
    plans?: any[];
    pricing?: any;
    annualDiscountPercent?: number;
    updatedAt?: string;
  }
): {
  plans: UnifiedPlanRecord[];
  annualDiscountPercent: number;
  pricing: Record<string, any>;
  updatedAt: string;
} {
  const updatedAt = input.updatedAt || new Date().toISOString();
  const current = resolveUnifiedPlans(draft);
  const discountPct = clampDiscount(
    input.annualDiscountPercent ?? input.pricing?.annualDiscountPercent,
    current.annualDiscountPercent
  );

  const nextPlans: UnifiedPlanRecord[] = DEFAULT_UNIFIED_PLANS.map((def) => {
    const curPlan = current.plans.find((p) => p.id === def.id) || def;
    const webKey = PLAN_TO_WEB_KEY[def.id];
    const incomingPlan = Array.isArray(input.plans)
      ? input.plans.find((p: any) => p?.id === def.id)
      : undefined;
    const incomingWeb = input.pricing?.[webKey];

    const monthlyPrice = sanitizeMoney(
      incomingPlan?.monthlyPrice ?? incomingWeb?.price,
      curPlan.monthlyPrice
    );
    const computedAnnual = computeAnnualPrice(monthlyPrice, discountPct);
    const annualRaw = incomingPlan?.annualPrice ?? incomingWeb?.annualPrice;
    const annualPrice =
      monthlyPrice === 0
        ? 0
        : annualRaw !== undefined && Number.isFinite(Number(annualRaw)) && Number(annualRaw) > 0
        ? Math.round(Number(annualRaw))
        : computedAnnual;

    const name = String(incomingPlan?.name ?? incomingWeb?.label ?? curPlan.name).trim() || curPlan.name;
    const tagline = String(incomingPlan?.tagline ?? incomingWeb?.tagline ?? curPlan.tagline).trim();
    const badge =
      incomingPlan?.badge !== undefined
        ? String(incomingPlan.badge || '')
        : incomingWeb?.badge !== undefined
        ? String(incomingWeb.badge || '')
        : curPlan.badge || '';
    const includesPrefix =
      incomingPlan?.includesPrefix !== undefined
        ? String(incomingPlan.includesPrefix || '')
        : incomingWeb?.includesPrefix !== undefined
        ? String(incomingWeb.includesPrefix || '')
        : curPlan.includesPrefix || '';
    const features = normalizeFeaturesArray(
      incomingPlan?.features ?? incomingWeb?.features,
      curPlan.features
    );
    const featuresHtml =
      incomingPlan?.featuresHtml !== undefined
        ? String(incomingPlan.featuresHtml || '')
        : incomingWeb?.featuresHtml !== undefined
        ? String(incomingWeb.featuresHtml || '')
        : curPlan.featuresHtml;

    return {
      id: def.id,
      name,
      monthlyPrice,
      annualPrice,
      tagline,
      badge,
      includesPrefix,
      highlighted:
        typeof incomingPlan?.highlighted === 'boolean' ? incomingPlan.highlighted : curPlan.highlighted,
      features,
      ...(featuresHtml ? { featuresHtml } : {}),
      isLocked: typeof incomingPlan?.isLocked === 'boolean' ? incomingPlan.isLocked : Boolean(curPlan.isLocked),
      ...(incomingPlan?.restrictedMessage || curPlan.restrictedMessage
        ? { restrictedMessage: String(incomingPlan?.restrictedMessage || curPlan.restrictedMessage) }
        : {}),
      allowedExams:
        Array.isArray(incomingPlan?.allowedExams) && incomingPlan.allowedExams.length > 0
          ? incomingPlan.allowedExams
          : curPlan.allowedExams || ['UPSC_CSE', 'APPSC_GROUP_1', 'TGPSC_GROUP_1', 'COMBINED'],
    };
  });

  const nextPricing = buildWebsitePricingFromPlans(nextPlans, discountPct, draft?.websiteConfig?.pricing);

  if (!draft.websiteConfig || typeof draft.websiteConfig !== 'object') {
    draft.websiteConfig = {};
  }
  draft.websiteConfig.pricing = nextPricing;
  draft.websiteConfig.pricingUpdatedAt = updatedAt;
  draft.websiteConfig.updatedAt = updatedAt;

  if (!draft.adminPlatformConfig || typeof draft.adminPlatformConfig !== 'object') {
    draft.adminPlatformConfig = {};
  }
  draft.adminPlatformConfig.plans = nextPlans;
  draft.adminPlatformConfig.annualDiscountPercent = discountPct;
  draft.adminPlatformConfig._pricingUpdatedAt = updatedAt;
  draft.adminPlatformConfig._savedAt = updatedAt;

  if (!draft.homeConfig || typeof draft.homeConfig !== 'object') {
    draft.homeConfig = {};
  }
  draft.homeConfig.subscriptionPlans = nextPlans;

  return {
    plans: nextPlans,
    annualDiscountPercent: discountPct,
    pricing: nextPricing,
    updatedAt,
  };
}

/**
 * Resolves exact INR prices for Razorpay order creation & payment verification.
 */
export function resolvePlanPricesInrFromDraft(
  data: any,
  plan: string
): { monthly: number; annual: number } | null {
  const normalizedId = TIER_NAME_TO_ID[String(plan || '').trim().toLowerCase()];
  if (!normalizedId || normalizedId === 'free') return null;

  const { plans, annualDiscountPercent } = resolveUnifiedPlans(data);
  const found = plans.find((p) => p.id === normalizedId);
  if (!found || found.monthlyPrice <= 0) return null;

  const monthly = Math.round(found.monthlyPrice);
  const annual =
    found.annualPrice > 0 ? Math.round(found.annualPrice) : computeAnnualPrice(monthly, annualDiscountPercent);
  return { monthly, annual };
}
