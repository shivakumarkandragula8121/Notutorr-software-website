import { Router, Request, Response } from 'express';
import { db } from '../database/db';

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
