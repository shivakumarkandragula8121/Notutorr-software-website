import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { createAdminToken, getAdminCredentials, verifyAdminToken } from '../middleware/adminAuth';
import { createRateLimiter } from '../middleware/rateLimit';

export const authRouter = Router();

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
  res.json({
    success: true,
    token,
    expiresAt,
    username: creds.username,
  });
});

// GET /api/admin/session
authRouter.get('/session', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const session = token ? verifyAdminToken(token) : null;

  if (!session) {
    return res.status(401).json({ success: false, authenticated: false });
  }

  res.json({
    success: true,
    authenticated: true,
    username: session.sub,
    expiresAt: session.exp,
  });
});
