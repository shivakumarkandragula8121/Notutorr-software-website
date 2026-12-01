import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

function getSigningSecret(): string {
  return process.env.ADMIN_TOKEN_SECRET || EPHEMERAL_SECRET;
}

export function getAdminCredentials(): { username: string; password: string; isDefault: boolean } {
  const username = process.env.ADMIN_USERNAME || 'admin';
  const envPass = process.env.ADMIN_PASSWORD;
  if (envPass) {
    return { username, password: envPass, isDefault: false };
  }
  return { username, password: 'notutorr-admin-2026', isDefault: true };
}

export function createAdminToken(username: string): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ sub: username, role: 'admin', exp: expiresAt })).toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

export function verifyAdminToken(token: string): { sub: string; role: string; exp: number } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payload, sig] = parts;
    const expectedSig = crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!decoded || decoded.role !== 'admin' || typeof decoded.exp !== 'number' || decoded.exp < Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const session = token ? verifyAdminToken(token) : null;

  if (!session) {
    return res.status(401).json({
      success: false,
      message: 'Admin authentication required. Please sign in at /admin.',
    });
  }

  (req as any).adminUser = session.sub;
  next();
}
