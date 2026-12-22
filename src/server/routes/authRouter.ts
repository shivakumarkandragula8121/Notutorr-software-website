import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import {
  ADMIN_SESSION_COOKIE,
  createAdminToken,
  extractAdminToken,
  getAdminCredentials,
  requireAdminAuth,
  verifyAdminToken,
} from '../middleware/adminAuth';
import { createRateLimiter } from '../middleware/rateLimit';
import { db } from '../database/db';
import { resolveUnifiedPlans } from '../utils/subscriptionPricingSync';

export const authRouter = Router();

// Real-time SSE subscribers listening for admin platform config / notification updates
const platformConfigStreamClients = new Set<Response>();

export function broadcastPlatformConfigUpdate(
  savedAt: string,
  meta?: { kind?: 'sync' | 'force_update' | 'config'; revision?: string; message?: string }
): void {
  const payload = `event: config_updated\ndata: ${JSON.stringify({
    savedAt,
    kind: meta?.kind || 'config',
    revision: meta?.revision || savedAt,
    ...(meta?.message ? { message: meta.message } : {}),
  })}\n\n`;
  for (const client of platformConfigStreamClients) {
    try {
      client.write(payload);
    } catch {
      platformConfigStreamClients.delete(client);
    }
  }
}

const loginRateLimit = createRateLimiter(10, 15 * 60 * 1000); // 10 attempts per 15 mins

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// POST /api/admin/login
authRouter.post('/login', loginRateLimit, (req: Request, res: Response) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password are required.' });
  }

  const creds = getAdminCredentials();
  if (process.env.NODE_ENV === 'production' && creds.isDefault) {
    return res.status(503).json({
      success: false,
      message: 'Server ADMIN_PASSWORD is not configured for production.',
    });
  }

  if (!safeEqual(String(username).trim(), creds.username) || !safeEqual(String(password), creds.password)) {
    return res.status(401).json({ success: false, message: 'Invalid admin username or password.' });
  }

  const { token, expiresAt } = createAdminToken(creds.username);
  res.cookie(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && req.secure,
    path: '/',
    maxAge: 12 * 60 * 60 * 1000,
  });
  res.json({
    success: true,
    token,
    expiresAt,
    username: creds.username,
  });
});

// POST /api/admin/logout
authRouter.post('/logout', (_req: Request, res: Response) => {
  res.clearCookie(ADMIN_SESSION_COOKIE, { path: '/' });
  res.json({ success: true });
});

// GET /api/admin/session
authRouter.get('/session', (req: Request, res: Response) => {
  const token = extractAdminToken(req);
  const session = token ? verifyAdminToken(token) : null;

  if (!session) {
    return res.status(401).json({ success: false, authenticated: false });
  }

  res.cookie(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && req.secure,
    path: '/',
    maxAge: 12 * 60 * 60 * 1000,
  });

  res.json({
    success: true,
    authenticated: true,
    username: session.sub,
    expiresAt: session.exp,
  });
});

// GET /api/admin/platform-config/version — Lightweight change check for connected clients
authRouter.get('/platform-config/version', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const full = db.get() as any;
  const savedAt = full.adminPlatformConfig?._savedAt || null;
  const syncRevision = full.softwareUpdateConfig?.syncRevision || null;
  const lastSyncedAt = full.softwareUpdateConfig?.lastSyncedAt || null;
  res.json({ success: true, savedAt, syncRevision, lastSyncedAt });
});

// GET /api/admin/platform-config/stream — Real-time Server-Sent Events feed for Study Space
authRouter.get('/platform-config/stream', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  if (typeof (res as any).flushHeaders === 'function') {
    (res as any).flushHeaders();
  }

  platformConfigStreamClients.add(res);
  const full = db.get() as any;
  const currentSavedAt = full.adminPlatformConfig?._savedAt || null;
  const syncRevision = full.softwareUpdateConfig?.syncRevision || null;
  res.write(`event: connected\ndata: ${JSON.stringify({ savedAt: currentSavedAt, syncRevision })}\n\n`);

  const heartbeat = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {
      clearInterval(heartbeat);
      platformConfigStreamClients.delete(res);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    platformConfigStreamClients.delete(res);
  });
});

// GET /api/admin/platform-config — Fetch persisted Admin Panel platform configuration
authRouter.get('/platform-config', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const fullData = db.get() as any;
  const saved = fullData.adminPlatformConfig || null;
  const unified = resolveUnifiedPlans(fullData);
  const hydrated = saved
    ? {
        ...saved,
        plans: unified.plans,
        annualDiscountPercent: unified.annualDiscountPercent,
      }
    : null;
  res.json({ success: true, data: hydrated });
});

// PUT /api/admin/platform-config — Persist Admin Panel platform configuration to server
authRouter.put('/platform-config', requireAdminAuth, (req: Request, res: Response) => {
  const payload = req.body;
  if (!payload || typeof payload !== 'object') {
    return res.status(400).json({ success: false, message: 'Invalid config payload.' });
  }
  const updatedAt = new Date().toISOString();
  db.update((draft: any) => {
    const safePayload = { ...payload };
    // Subscriptions are exclusively governed via /api/subscriptions/plans & /api/home/plans
    // so saving unrelated admin modules never overwrites unified live subscription pricing.
    delete safePayload.plans;
    delete safePayload.annualDiscountPercent;
    const unified = resolveUnifiedPlans(draft);
    draft.adminPlatformConfig = {
      ...(draft.adminPlatformConfig || {}),
      ...safePayload,
      plans: unified.plans,
      annualDiscountPercent: unified.annualDiscountPercent,
      _savedAt: updatedAt,
    };
  });
  broadcastPlatformConfigUpdate(updatedAt);
  return res.json({ success: true, savedAt: updatedAt });
});
