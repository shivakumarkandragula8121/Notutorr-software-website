import { NavigationModuleId } from '../types';
import { adminService } from './adminService';

export type PlanTier = 'Free' | 'Basic' | 'Pro' | 'Premium';

export interface PlanDetails {
  id: string;
  tier: PlanTier;
  name: string;
  price: number;
  priceDisplay: string;
  period: string;
  badge?: string;
  tagline: string;
  description: string;
  features: string[];
  recommended?: boolean;
}

export const NOTUTORR_PLANS: PlanDetails[] = [
  {
    id: 'free',
    tier: 'Free',
    name: 'Free Plan',
    price: 0,
    priceDisplay: '₹0',
    period: 'forever',
    tagline: 'Foundation Self-Study Suite',
    description: 'Download software, daily study plan, habits, skills, daily journal, current affairs & PYQs.',
    features: [
      'Download & install desktop software',
      'Daily Study Plan & Timetable scheduler',
      'Habits Tracker & Skills Matrix',
      'Private Daily Journal & Pomodoro Focus Timer',
      'Daily UPSC Current Affairs with Word & PDF dossiers',
      '10-Year Prelims & Mains PYQ Archive (2017–2026)',
      'Aspirant Performance analytics overview',
    ],
  },
  {
    id: 'basic',
    tier: 'Basic',
    name: 'Basic Plan',
    price: 99,
    priceDisplay: '₹99',
    period: '/month',
    tagline: 'Smart Organization & 24/7 AI Mentorship',
    description: 'All Free features + Notion-style Notebook organizer and 24/7 AI Professor for concept clarity.',
    features: [
      'Everything included in Free Plan',
      'Smart Notebook: Notion-style block editor & subject binders',
      '24/7 AI Professor: Instant UPSC syllabus mentor & doubt solver',
      'Model answer critique & topic concept breakdowns',
      'Personal preparation dossier & syllabus-mapped binders',
    ],
  },
  {
    id: 'pro',
    tier: 'Pro',
    name: 'Pro Plan',
    price: 249,
    priceDisplay: '₹249',
    period: '/month',
    badge: 'Most Popular',
    recommended: true,
    tagline: 'Full Exam Simulation & Core Study Material',
    description: 'All Free & Basic features + Learning Space study notes, revision notes, topic PYQs/MCQs & Test Series.',
    features: [
      'Everything in Free & Basic Plans',
      'Learning Space Study Material across 19 UPSC subjects',
      'High-yield Quick Revision Notes & Mindmaps',
      'Topic-wise PYQs with model explanations',
      'Subject Chapter MCQ Question Banks',
      'Prelims 120-min Real Exam Simulator with negative marking',
      'Mains 3-hr Exam Simulator with 20-min Answer Sheet Upload',
      '6-Parameter AI Paper Valuation & Detailed Score Report Card',
      '4 Downloadable Progress Reports (Daily, Weekly, Monthly, Overall)',
    ],
  },
  {
    id: 'premium',
    tier: 'Premium',
    name: 'Premium Plan',
    price: 499,
    priceDisplay: '₹499',
    period: '/month',
    badge: 'Elite Officer Tier',
    tagline: 'All-Access Pass: Course Videos & Officers Space',
    description: 'Everything included: Full course lecture videos and India’s most elite Officers Space community.',
    features: [
      'Everything in Pro Plan (Unrestricted all-access pass)',
      'Full Course Lecture Video Classes across all 19 subjects',
      'Officers Space: India’s premier civil service aspirant community',
      'Exclusive Live Debate Rooms with real-time participation',
      'Community Peer Star Rewards & Officer Charter Standing',
      'Priority Academic Grievance Redressal & Help Desk',
    ],
  },
];

export const normalizePlanTier = (rawPlan?: string): PlanTier => {
  if (!rawPlan) return 'Free';
  const lower = rawPlan.toLowerCase();
  if (lower.includes('premium')) return 'Premium';
  if (lower.includes('pro')) return 'Pro';
  if (lower.includes('basic')) return 'Basic';
  return 'Free';
};

export const PLAN_RANKS: Record<PlanTier, number> = {
  Free: 0,
  Basic: 1,
  Pro: 2,
  Premium: 3,
};

export const hasPlanAccess = (userPlan: string | undefined, requiredPlan: PlanTier): boolean => {
  const current = normalizePlanTier(userPlan);
  return PLAN_RANKS[current] >= PLAN_RANKS[requiredPlan];
};

export const getRequiredPlanForModule = (moduleId: NavigationModuleId): PlanTier => {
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
    if (config?.plans && config.plans.length > 0) {
      return config.plans.map((p) => {
        const tier = (p.id.charAt(0).toUpperCase() + p.id.slice(1)) as PlanTier;
        return {
          id: p.id,
          tier,
          name: p.name,
          price: p.monthlyPrice,
          priceDisplay: p.monthlyPrice === 0 ? '₹0' : `₹${p.monthlyPrice}`,
          period: p.monthlyPrice === 0 ? 'forever' : '/month',
          badge: p.badge,
          recommended: p.highlighted,
          tagline: p.tagline,
          description: p.tagline,
          features: p.features,
        };
      });
    }
  } catch (e) {}
  return NOTUTORR_PLANS;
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
