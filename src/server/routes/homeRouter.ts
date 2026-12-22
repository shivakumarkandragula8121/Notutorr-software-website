import { Router, Request, Response } from 'express';
import { db } from '../database/db';
import { broadcastPlatformConfigUpdate } from './authRouter';
import { applyUnifiedSubscriptionUpdate, resolveUnifiedPlans } from '../utils/subscriptionPricingSync';

export const homeRouter = Router();

// GET home configuration (banners, active candidate greeting, quote, announcements)
homeRouter.get('/', (req: Request, res: Response) => {
  const data = db.get();
  res.json({
    success: true,
    data: {
      activeCandidateName: data.activeCandidateName,
      greetingHeadline: `Hi, ${data.activeCandidateName}`,
      heroBannerUrl: data.homeConfig.heroBannerUrl,
      pageBanners: data.homeConfig.pageBanners,
      quoteOfTheDay: data.homeConfig.quoteOfTheDay,
      announcements: data.homeConfig.announcements,
    },
  });
});

// PUT update hero banner or specific module banner
homeRouter.put('/banner', (req: Request, res: Response) => {
  const { moduleName, bannerUrl } = req.body;
  if (!bannerUrl) {
    return res.status(400).json({ success: false, message: 'bannerUrl is required.' });
  }

  const modKey = moduleName || 'home';
  db.update((draft) => {
    if (!draft.homeConfig.pageBanners) {
      draft.homeConfig.pageBanners = {};
    }
    draft.homeConfig.pageBanners[modKey] = bannerUrl;
    if (modKey === 'home') {
      draft.homeConfig.heroBannerUrl = bannerUrl;
    }
  });

  res.json({
    success: true,
    message: `Banner for ${modKey} updated successfully`,
    bannerUrl,
  });
});

// PUT switch active candidate session (updates greeting: "Hi, {userName}")
homeRouter.put('/greeting', (req: Request, res: Response) => {
  const { candidateName } = req.body;
  if (!candidateName) {
    return res.status(400).json({ success: false, message: 'candidateName is required.' });
  }

  db.update((draft) => {
    draft.activeCandidateName = candidateName;
  });

  res.json({
    success: true,
    activeCandidateName: candidateName,
    greetingHeadline: `Hi, ${candidateName}`,
  });
});

// GET subscription plan lock/pricing config
homeRouter.get('/plans', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const unified = resolveUnifiedPlans(db.get());
  res.json({ success: true, plans: unified.plans, annualDiscountPercent: unified.annualDiscountPercent });
});

// PUT update subscription plan lock/pricing config
homeRouter.put('/plans', (req: Request, res: Response) => {
  const { plans, annualDiscountPercent } = req.body || {};
  if (!Array.isArray(plans)) {
    return res.status(400).json({ success: false, message: 'plans array is required.' });
  }
  let synced: ReturnType<typeof applyUnifiedSubscriptionUpdate> | null = null;
  db.update((draft) => {
    synced = applyUnifiedSubscriptionUpdate(draft, { plans, annualDiscountPercent });
  });
  if (synced) {
    broadcastPlatformConfigUpdate((synced as any).updatedAt);
  }
  res.json({
    success: true,
    plans: synced ? (synced as any).plans : plans,
    annualDiscountPercent: synced ? (synced as any).annualDiscountPercent : 20,
  });
});
