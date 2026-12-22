import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';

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

export const ADMIN_SESSION_COOKIE = 'notutorr_admin_session';

export function parseAdminCookies(cookieHeader?: string): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) cookies[key] = decodeURIComponent(val);
  }
  return cookies;
}

export function extractAdminToken(req: Request): string {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer && verifyAdminToken(bearer)) {
      return bearer;
    }
  }
  const cookies = parseAdminCookies(req.headers.cookie);
  return cookies[ADMIN_SESSION_COOKIE] || '';
}

function isTrustedOriginForCookieCsrf(req: Request): boolean {
  const origin = String(req.headers.origin || '').trim();
  if (!origin) return true; // Non-browser or same-origin request without Origin header
  const allowedFromEnv = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  if (allowedFromEnv.includes(origin)) return true;
  if (
    origin === 'https://notutorr.com' ||
    origin === 'https://www.notutorr.com' ||
    origin.startsWith('http://localhost:') ||
    origin.startsWith('http://127.0.0.1:')
  ) {
    return true;
  }
  const host = String(req.headers.host || '').trim();
  if (host && (origin === `https://${host}` || origin === `http://${host}`)) return true;
  return false;
}

function recordAdminMutationAudit(req: Request, res: Response, adminUser: string): void {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return;
  const fullPath = `${req.baseUrl || ''}${req.path || ''}` || req.originalUrl || '';
  if (fullPath === '/api/admin/login' || fullPath === '/api/admin/logout') return;
  res.on('finish', () => {
    if (!isPostgresEnabled()) return;
    const id = `aud-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const targetRef = String(
      (req.params && (req.params.id || req.params.code || req.params.slug)) ||
        (req.body && (req.body.id || req.body.studentId || req.body.aspirantId || req.body.examId)) ||
        fullPath
    ).slice(0, 140);
    const adminRole = String(req.headers['x-admin-role'] || 'Super Admin').slice(0, 60);
    const details = {
      method: req.method,
      path: fullPath,
      statusCode: res.statusCode,
      ip: req.ip || '',
      userAgent: String(req.headers['user-agent'] || '').slice(0, 160),
    };
    getPool()
      .query(
        `INSERT INTO public.admin_audit_logs (id, target_user_id, admin_actor, admin_role, action, details_json, created_at)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb, NOW())`,
        [id, targetRef, adminUser, adminRole, `${req.method} ${fullPath}`.slice(0, 180), JSON.stringify(details)]
      )
      .catch(() => {
        // Non-fatal: never interrupt admin workflow if audit write fails transiently
      });
  });
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  const hasValidBearer =
    authHeader.startsWith('Bearer ') && Boolean(verifyAdminToken(authHeader.slice(7).trim()));
  const token = extractAdminToken(req);
  const session = token ? verifyAdminToken(token) : null;

  if (!session) {
    return res.status(401).json({
      success: false,
      message: 'Admin authentication required. Please sign in at /admin.',
    });
  }

  // CSRF Defense-in-Depth: when mutating via HttpOnly cookie alone, verify Origin matches trusted host
  if (!hasValidBearer && req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'OPTIONS') {
    if (!isTrustedOriginForCookieCsrf(req)) {
      return res.status(403).json({
        success: false,
        message: 'Cross-site request blocked by CSRF origin policy.',
      });
    }
  }

  (req as any).adminUser = session.sub;
  recordAdminMutationAudit(req, res, session.sub);
  next();
}
