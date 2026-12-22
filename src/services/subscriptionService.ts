import { NavigationModuleId } from '../types';
import { adminService } from './adminService';
import { getApiBase } from './apiClient';

export type PlanTier = 'Free' | 'Basic' | 'Pro' | 'Premium';
export type LearningResourceType = 'video' | 'notes' | 'revision-notes' | 'pyqs' | 'mcqs';
export type ExamEntitlementKey = 'UPSC_CSE' | 'APPSC_GROUP_1' | 'TGPSC_GROUP_1' | 'COMBINED';

// DEVELOPMENT MODE FLAG: Set to `false` to re-enable paid subscription locks when development is complete.
export const DEV_UNLOCK_ALL_PAID_FEATURES = true;

export const getPlanDisplayName = (tier: PlanTier): string => {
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
};

export interface PlanDetails {
  id: string;
  tier: PlanTier;
  name: string;
  price: number;
  annualPrice: number;
  annualDiscountPercent?: number;
  priceDisplay: string;
  period: string;
  badge?: string;
  includesPrefix?: string;
  tagline: string;
  description: string;
  features: string[];
  recommended?: boolean;
  allowedExams?: ExamEntitlementKey[];
}

export const NOTUTORR_PLANS: PlanDetails[] = [
  {
    id: 'free',
    tier: 'Free',
    name: 'Free Plan',
    price: 0,
    annualPrice: 0,
    priceDisplay: '₹0',
    period: 'forever',
    badge: 'FREE FOREVER',
    tagline: 'Start your UPSC journey with the right strategy, structure and resources.',
    description: 'Start your UPSC journey with the right strategy, structure and resources.',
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
    tier: 'Basic',
    name: 'Essential Plan',
    price: 149,
    annualPrice: 1428,
    priceDisplay: '₹149',
    period: '/month',
    badge: 'SELF-STUDY',
    tagline: 'Go beyond preparation. Build discipline, productivity and consistent performance.',
    description: 'Everything included in the Free Plan, plus Smart Notebook, Performance, Habit Tracker, Skills, Daily Planner & Personal Journal.',
    features: [
      'Everything included in the Free Plan, plus:',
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
    tier: 'Pro',
    name: 'Pro Scholar',
    price: 499,
    annualPrice: 4788,
    priceDisplay: '₹499',
    period: '/month',
    badge: 'MOST POPULAR',
    recommended: true,
    tagline: 'Complete UPSC Learning & Test Preparation Ecosystem. Prepare systematically. Practise consistently. Perform confidently.',
    description: 'Everything included in the Free and Essential Plans, plus Learning Space, PYQ Practice, MCQ Practice & Test Series.',
    features: [
      'Everything included in the Free and Essential Plans, plus:',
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
    tier: 'Premium',
    name: 'Premium Officer',
    price: 999,
    annualPrice: 9588,
    priceDisplay: '₹999',
    period: '/month',
    badge: 'OFFICER STANDING',
    tagline: 'The Complete UPSC Preparation & Mentorship Ecosystem. Prepare Like an Aspirant. Think Like an Officer.',
    description: 'Everything included in Free, Essential and Pro Scholar plans, plus 24/7 AI Professor, Answer Writing & Officers Space.',
    features: [
      'Everything included in Free, Essential and Pro Scholar plans, plus:',
      '24/7 AI Professor – Round-the-clock AI doubt-solving, instant explanations & personalised UPSC academic assistance.',
      'Answer Writing Excellence – Regular UPSC Mains answer-writing sessions, structured improvement & evaluation feedback.',
      'Weekly Essay Mock Tests – Weekly contemporary & philosophical essay mocks with structuring guidance & feedback.',
      'Officers Space – Exclusive India-wide aspirant community for meaningful academic discussions, current affairs & strategy sharing.',
      'Focused Preparation Network – No endless scrolling or distractions; a dedicated space to connect, discuss, learn and grow together.',
    ],
  },
];

export const normalizePlanTier = (rawPlan?: string): PlanTier => {
  if (!rawPlan) return 'Free';
  const lower = rawPlan.toLowerCase();
  if (lower.includes('premium') || lower.includes('officer')) return 'Premium';
  if (lower.includes('pro') || lower.includes('scholar')) return 'Pro';
  if (lower.includes('basic') || lower.includes('essential')) return 'Basic';
  return 'Free';
};

export const hasAdminSession = (): boolean => {
  if (typeof window === 'undefined') return false;
  return Boolean(window.localStorage.getItem('notutorr_admin_token'));
};

export const isPaidOrAdminUser = (rawPlan?: string): boolean => {
  return hasAdminSession() || normalizePlanTier(rawPlan) !== 'Free';
};

export const PLAN_RANKS: Record<PlanTier, number> = {
  Free: 0,
  Basic: 1,
  Pro: 2,
  Premium: 3,
};

export const isPlanLocked = (tier: PlanTier): boolean => {
  if (DEV_UNLOCK_ALL_PAID_FEATURES) return false;
  try {
    const config = adminService.getConfig();
    const target = config?.plans?.find((p) => p.id === tier.toLowerCase());
    return Boolean(target?.isLocked);
  } catch {
    return false;
  }
};

export const hasPlanAccess = (userPlan: string | undefined, requiredPlan: PlanTier): boolean => {
  if (DEV_UNLOCK_ALL_PAID_FEATURES) {
    return true;
  }
  if (isPlanLocked(requiredPlan)) {
    return false;
  }
  const current = normalizePlanTier(userPlan);
  return PLAN_RANKS[current] >= PLAN_RANKS[requiredPlan];
};

export const getRequiredPlanForLearningResource = (
  resourceType: LearningResourceType,
  overrideRequiredPlan?: string
): PlanTier => {
  if (DEV_UNLOCK_ALL_PAID_FEATURES) return 'Free';
  if (overrideRequiredPlan) {
    const normalized = normalizePlanTier(overrideRequiredPlan);
    if (overrideRequiredPlan.toLowerCase() === 'free') return 'Free';
    if (normalized !== 'Free') return normalized;
  }
  switch (resourceType) {
    case 'pyqs':
    case 'mcqs':
      return 'Basic'; // Essential Plan
    case 'notes':
    case 'revision-notes':
      return 'Pro'; // Pro Scholar Plan
    case 'video':
    default:
      return 'Premium'; // Premium Officer Plan
  }
};

export const getRequiredPlanForModule = (moduleId: NavigationModuleId): PlanTier => {
  if (DEV_UNLOCK_ALL_PAID_FEATURES) return 'Free';
  switch (moduleId) {
    case 'notebook':
    case 'ask-ai-tutor':
      return 'Basic'; // ₹99
    case 'test-series':
      return 'Pro'; // ₹249
    case 'group-discussions':
      return 'Premium'; // ₹499
    default:
      return 'Free';
  }
};

export const getPlanDetails = (tier: PlanTier): PlanDetails => {
  const plans = getAvailablePlans();
  return plans.find((p) => p.tier === tier) || plans[0];
};

export const getAvailablePlans = (): PlanDetails[] => {
  try {
    const config = adminService.getConfig();
    const discountPct = Number(config?.annualDiscountPercent ?? 20);
    if (config?.plans && config.plans.length > 0) {
      return config.plans.map((p) => {
        const tier = (p.id.charAt(0).toUpperCase() + p.id.slice(1)) as PlanTier;
        const monthly = Number(p.monthlyPrice) || 0;
        const annual =
          monthly === 0
            ? 0
            : Number(p.annualPrice) > 0
            ? Math.round(Number(p.annualPrice))
            : Math.round(monthly * 12 * (1 - discountPct / 100));
        return {
          id: p.id,
          tier,
          name: p.name,
          price: monthly,
          annualPrice: annual,
          annualDiscountPercent: discountPct,
          priceDisplay: monthly === 0 ? '₹0' : `₹${monthly}`,
          period: monthly === 0 ? 'forever' : '/month',
          badge: p.badge,
          includesPrefix: p.includesPrefix,
          recommended: p.highlighted,
          tagline: p.tagline,
          description: p.tagline,
          features: p.features,
          allowedExams: p.allowedExams,
        };
      });
    }
  } catch (e) {}
  return NOTUTORR_PLANS;
};

export const refreshPlansFromServer = async (): Promise<PlanDetails[]> => {
  try {
    const res = await fetch(`${getApiBase()}/subscriptions/plans`, { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      if (json?.success && Array.isArray(json.plans) && json.plans.length > 0) {
        const cfg = adminService.getConfig();
        adminService.saveConfig(
          {
            ...cfg,
            plans: json.plans,
            annualDiscountPercent:
              typeof json.annualDiscountPercent === 'number'
                ? json.annualDiscountPercent
                : cfg.annualDiscountPercent ?? 20,
          },
          true
        );
      }
    }
  } catch {
    // fallback to current cached plans
  }
  return getAvailablePlans();
};

export const isExamEntitledForTier = (
  tier: PlanTier,
  examKey: ExamEntitlementKey
): boolean => {
  if (DEV_UNLOCK_ALL_PAID_FEATURES) return true;
  const details = getPlanDetails(tier);
  if (!details.allowedExams || details.allowedExams.length === 0) return true;
  return details.allowedExams.includes(examKey);
};

export const getPlanBadgeClass = (plan: PlanTier): string => {
  switch (plan) {
    case 'Premium':
      return 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-2xs border border-amber-400/50';
    case 'Pro':
      return 'bg-purple-100 text-purple-700 border border-purple-200/80';
    case 'Basic':
      return 'bg-blue-100 text-blue-700 border border-blue-200/80';
    case 'Free':
    default:
      return 'bg-slate-100 text-slate-700 border border-slate-200';
  }
};
