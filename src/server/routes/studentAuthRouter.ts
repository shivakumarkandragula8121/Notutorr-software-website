import { Router, Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { db } from '../database/db';
import { createRateLimiter } from '../middleware/rateLimit';
import { syncUserRegistrationToProfile } from './userManagementRouter';
import { allocateNextRegistrationCode } from '../services/registrationCodeService';
import {
  sendGmailLoginOtpEmail,
  sendPasswordRecoveryEmail,
  sendRegistrationNotifications,
} from '../services/notificationMailer';
import { sendRegistrationWhatsAppNotifications } from '../services/whatsappService';
import { examManagementStore } from '../services/examManagementStore';

export const studentAuthRouter = Router();

const authRateLimit = createRateLimiter(25, 15 * 60 * 1000);
const recoveryRateLimit = createRateLimiter(5, 15 * 60 * 1000);
const STUDENT_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days inactivity/session limit
export const STUDENT_SESSION_COOKIE = 'notutorr_student_session';
const EPHEMERAL_STUDENT_SECRET = crypto.randomBytes(32).toString('hex');

function getStudentSigningSecret(): string {
  if (process.env.STUDENT_TOKEN_SECRET) return process.env.STUDENT_TOKEN_SECRET;
  const base = process.env.ADMIN_TOKEN_SECRET || EPHEMERAL_STUDENT_SECRET;
  // Cryptographically isolate student signing key from admin signing key via domain separation
  return crypto.createHmac('sha256', base).update('notutorr-student-token-domain-v1').digest('hex');
}

function getLegacyStudentSigningSecret(): string | null {
  if (process.env.STUDENT_TOKEN_SECRET || !process.env.ADMIN_TOKEN_SECRET) return null;
  return process.env.ADMIN_TOKEN_SECRET;
}

function parseStudentCookies(cookieHeader?: string): Record<string, string> {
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

export function extractStudentToken(req: Request): string {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }
  const cookies = parseStudentCookies(req.headers.cookie);
  return cookies[STUDENT_SESSION_COOKIE] || '';
}

function setStudentSessionCookie(req: Request, res: Response, token: string): void {
  res.cookie(STUDENT_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && (req.secure || req.headers['x-forwarded-proto'] === 'https'),
    path: '/',
    maxAge: STUDENT_SESSION_TTL_MS,
  });
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, expectedHex] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function createStudentToken(aspirantId: string, email: string): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + STUDENT_SESSION_TTL_MS;
  const payload = Buffer.from(
    JSON.stringify({ sub: aspirantId, email, role: 'student', exp: expiresAt })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', getStudentSigningSecret()).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifyStudentTokenWithSecret(
  token: string,
  secret: string
): { sub: string; email: string; role: string; exp: number } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payload, sig] = parts;
    const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!decoded || decoded.role !== 'student' || typeof decoded.exp !== 'number' || decoded.exp < Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function verifyStudentToken(token: string): { sub: string; email: string; role: string; exp: number } | null {
  const primary = verifyStudentTokenWithSecret(token, getStudentSigningSecret());
  if (primary) return primary;
  const legacy = getLegacyStudentSigningSecret();
  return legacy ? verifyStudentTokenWithSecret(token, legacy) : null;
}

export function getOptionalStudentId(req: Request): string {
  const token = extractStudentToken(req);
  const session = token ? verifyStudentToken(token) : null;
  if (session?.sub) return session.sub;
  return 'aspirant-current';
}

export function isSafeMediaUrl(url: unknown, allowInternalSvgData = false): boolean {
  const s = String(url || '').trim();
  if (!s) return true;
  if (s.startsWith('/uploads/') && !s.includes('..')) return true;
  if (/^https?:\/\//i.test(s)) return true;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-zA-Z0-9+/=\s]+$/i.test(s)) return true;
  if (allowInternalSvgData && /^data:image\/svg\+xml;/i.test(s)) return true;
  return false;
}

export function requireStudentAuth(req: Request, res: Response, next: NextFunction) {
  const token = extractStudentToken(req);
  const session = token ? verifyStudentToken(token) : null;
  if (!session) {
    return res.status(401).json({ success: false, message: 'Student authentication required.' });
  }
  (req as any).studentId = session.sub;
  (req as any).studentEmail = session.email;
  next();
}

const RECOVERY_TTL_MS = 15 * 60 * 1000; // 15 minutes single-use temporary credential

type StrictExamId = 'UPSC_CSE' | 'APPSC_GROUP_1' | 'TGPSC_GROUP_1';

function parseStrictExamId(raw?: unknown): StrictExamId | null {
  const v = String(raw || '').trim().toUpperCase();
  if (!v) return null;
  if (v === 'UPSC' || v === 'UPSC_CSE' || v === 'UPSC CSE' || v === 'UPSC CIVIL SERVICES') return 'UPSC_CSE';
  if (v === 'APPSC' || v === 'APPSC_GROUP_1' || v === 'APPSC GROUP I' || v === 'APPSC GROUP 1') {
    return 'APPSC_GROUP_1';
  }
  if (
    v === 'TGPSC' ||
    v === 'TSPSC' ||
    v === 'TGPSC_GROUP_1' ||
    v === 'TGPSC GROUP I' ||
    v === 'TGPSC GROUP 1'
  ) {
    return 'TGPSC_GROUP_1';
  }
  return null;
}

function examIdToShortCode(examId: StrictExamId): 'UPSC' | 'APPSC' | 'TGPSC' {
  if (examId === 'APPSC_GROUP_1') return 'APPSC';
  if (examId === 'TGPSC_GROUP_1') return 'TGPSC';
  return 'UPSC';
}

function hasSavedExamPreference(student: any): boolean {
  if (!student) return false;
  const active = student?.examPreferences?.activeExam;
  if (active && (parseStrictExamId(active) || examManagementStore.resolveKnownExamSync(active))) return true;
  const target = student?.upscCseDetails?.targetExam;
  if (target && (parseStrictExamId(target) || examManagementStore.resolveKnownExamSync(target))) return true;
  return false;
}

function sanitizeStudent(student: any) {
  if (!student) return null;
  const { passwordHash, password_hash, securityRecovery, ...rest } = student;
  return {
    ...rest,
    mustChangePassword: Boolean(rest.mustChangePassword),
    needsExamSelection: !hasSavedExamPreference(rest),
  };
}

function generateSingleUseCredential(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const bytes = crypto.randomBytes(10);
  let out = 'Ntr-';
  for (let i = 0; i < bytes.length; i++) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

// POST /api/student/register — supports Email OR Mobile Number + Username + Target Exam + Password
studentAuthRouter.post('/register', authRateLimit, async (req: Request, res: Response) => {
  try {
    const { name, email, phone, username, password, targetYear, targetExam, optionalSubject } = req.body || {};
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPhone = String(phone || '').trim().replace(/\s+/g, '');
    const cleanUsername = String(username || '').trim().toLowerCase();
    let activeExamRecord =
      req.body?.targetExam !== undefined
        ? await examManagementStore.resolveActiveExam(String(req.body.targetExam).trim())
        : null;
    if (req.body?.targetExam === undefined) {
      const enabledList = await examManagementStore.listExams({ includeDisabled: false, includeArchived: false });
      activeExamRecord = enabledList.find((e) => e.id === 'UPSC_CSE') || enabledList[0] || null;
    }
    if (!activeExamRecord) {
      return res.status(400).json({
        success: false,
        message: 'Selected examination is unavailable or invalid. Please choose an active examination.',
      });
    }
    const resolvedExamId = activeExamRecord.id;
    const cleanTargetExam = activeExamRecord.code;
    const parsedYear = Number(targetYear || 2027);

    if (!cleanName || !password) {
      return res.status(400).json({ success: false, message: 'Full name and password are required.' });
    }
    if (!cleanEmail && !cleanPhone) {
      return res.status(400).json({ success: false, message: 'Please provide an email address or mobile number.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const id = `asp-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const storedEmail = cleanEmail || `${cleanPhone}@mobile.notutorr.local`;
    const derivedUsername =
      cleanUsername ||
      (cleanEmail ? cleanEmail.split('@')[0] : `asp_${cleanPhone.slice(-6)}`)
        .replace(/[^a-z0-9_.-]/g, '')
        .toLowerCase();

    const passwordHash = hashPassword(String(password));
    const { code: registrationCode } = await allocateNextRegistrationCode();
    const formattedExamTarget =
      cleanTargetExam === 'UPSC'
        ? `UPSC CSE ${parsedYear}`
        : `${activeExamRecord.shortLabel || cleanTargetExam} (${parsedYear})`;
    const nowIso = new Date().toISOString();
    const examPreferences = {
      activeExam: resolvedExamId,
      prepMode: 'single' as const,
      enrolledExams: [resolvedExamId],
      updatedAt: nowIso,
    };
    const profileJson = {
      id,
      registrationCode,
      uniqueUserCode: registrationCode,
      username: derivedUsername,
      name: cleanName,
      email: storedEmail,
      phone: cleanPhone,
      avatarUrl: '',
      enrolledDate: nowIso.split('T')[0],
      membership: {
        plan: 'Free',
        status: 'Active',
        billingCycle: 'Monthly',
        autoSubscription: false,
      },
      examPreferences,
      upscCseDetails: {
        targetYear: parsedYear,
        targetExam: cleanTargetExam,
        examTarget: formattedExamTarget,
        optionalSubject: String(optionalSubject || 'Geography Optional'),
      },
      adminControls: {
        accountStatus: 'Active',
      },
      personalMentorship: {
        hasJoined: false,
      },
      mustChangePassword: false,
    };

    if (isPostgresEnabled()) {
      const p = getPool();
      const existing = await p.query(
        `SELECT id FROM aspirants
         WHERE LOWER(email) = $1
            OR ($2 <> '' AND phone = $2)
            OR ($3 <> '' AND LOWER(profile_json->>'username') = $3)
         LIMIT 1`,
        [storedEmail, cleanPhone, derivedUsername]
      );
      if (existing.rows.length > 0) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email, mobile number, or username already exists.',
        });
      }
      await p.query(
        `INSERT INTO aspirants (id, name, phone, email, plan, membership_status, billing_cycle, auto_subscription, account_status, target_year, optional_subject, mentorship_joined, password_hash, last_login_at, profile_json, created_at, updated_at)
         VALUES ($1,$2,$3,$4,'Free','Active','Monthly',false,'Active',$5,$6,false,$7,NOW(),$8::jsonb,NOW(),NOW())`,
        [
          id,
          profileJson.name,
          profileJson.phone,
          storedEmail,
          profileJson.upscCseDetails.targetYear,
          profileJson.upscCseDetails.optionalSubject,
          passwordHash,
          JSON.stringify(profileJson),
        ]
      );
      await p.query(
        `INSERT INTO public.aspirant_exam_workspaces (student_id, active_exam, preparation_mode, enrolled_exams, updated_at)
         VALUES ($1, $2, 'single', $3::jsonb, NOW())
         ON CONFLICT (student_id) DO UPDATE SET active_exam = EXCLUDED.active_exam, preparation_mode = 'single', enrolled_exams = EXCLUDED.enrolled_exams, updated_at = NOW()`,
        [id, resolvedExamId, JSON.stringify([resolvedExamId])]
      ).catch(() => {});
    } else {
      const dupLocal = db.get().aspirants.find(
        (a: any) =>
          String(a.email || '').toLowerCase() === storedEmail ||
          (cleanPhone && String(a.phone || '') === cleanPhone) ||
          (derivedUsername && String(a.username || '').toLowerCase() === derivedUsername)
      );
      if (dupLocal) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email, mobile number, or username already exists.',
        });
      }
    }

    db.update((draft) => {
      draft.aspirants.unshift({ ...profileJson, passwordHash } as any);
    });

    await syncUserRegistrationToProfile({
      id,
      name: profileJson.name,
      email: storedEmail,
      phone: cleanPhone,
      plan: 'Free',
      targetYear: profileJson.upscCseDetails.targetYear,
      optionalSubject: profileJson.upscCseDetails.optionalSubject,
      platform: 'Web App',
      registrationCode,
    });

    const registeredAt = new Date().toISOString();
    const [mailResult, waResult] = await Promise.all([
      sendRegistrationNotifications({
        registrationCode,
        name: profileJson.name,
        email: storedEmail,
        phone: cleanPhone,
        username: derivedUsername,
        targetYear: profileJson.upscCseDetails.targetYear,
        optionalSubject: profileJson.upscCseDetails.optionalSubject,
        platform: 'Web App',
        registeredAt,
      }).catch((err) => {
        console.error('Registration notification error:', err);
        return {
          adminEmail: { sent: false, provider: 'none' as const },
          userEmail: { sent: false, provider: 'none' as const },
        };
      }),
      sendRegistrationWhatsAppNotifications({
        registrationCode,
        name: profileJson.name,
        phone: cleanPhone,
        email: storedEmail,
        targetYear: profileJson.upscCseDetails.targetYear,
        optionalSubject: profileJson.upscCseDetails.optionalSubject,
      }).catch((err) => {
        console.error('Registration WhatsApp error:', err);
        return {
          userWhatsApp: { sent: false, provider: 'click-to-chat' as const, shareUrl: undefined },
          adminWhatsApp: { sent: false, provider: 'click-to-chat' as const, shareUrl: undefined },
        };
      }),
    ]);

      const { token, expiresAt } = createStudentToken(id, storedEmail);
      setStudentSessionCookie(req, res, token);
      return res.status(201).json({
        success: true,
        token,
        expiresAt,
        registrationCode,
        notification: {
          title: 'Registration Successful',
          message: `Welcome to Notutorr Study Space! Your registration code is ${registrationCode}.`,
          registrationCode,
          adminEmailSent: mailResult.adminEmail.sent,
          userEmailSent: mailResult.userEmail.sent,
          whatsappSent: waResult.userWhatsApp.sent,
          whatsappShareUrl: waResult.userWhatsApp.shareUrl,
        },
        student: sanitizeStudent(profileJson),
      });
  } catch (err: any) {
    console.error('Student register error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Registration failed.' });
  }
});

// POST /api/student/login — supports regular password OR single-use expiring recovery credential
studentAuthRouter.post('/login', authRateLimit, async (req: Request, res: Response) => {
  try {
    const { identifier, email, password } = req.body || {};
    const rawIdentifier = String(identifier || email || '').trim();
    const rawPassword = String(password || '');
    if (!rawIdentifier || !rawPassword) {
      return res.status(400).json({ success: false, message: 'Username/Email/Mobile and password are required.' });
    }
    const cleanLower = rawIdentifier.toLowerCase();
    const cleanPhone = rawIdentifier.replace(/\s+/g, '');

    if (isPostgresEnabled()) {
      const p = getPool();
      const result = await p.query(
        `SELECT id, email, password_hash, plan, account_status, profile_json
         FROM aspirants
         WHERE LOWER(email) = $1
            OR phone = $2
            OR LOWER(COALESCE(profile_json->>'username', '')) = $1
         LIMIT 1`,
        [cleanLower, cleanPhone]
      );
      if (result.rows.length === 0) {
        return res.status(401).json({ success: false, message: 'Invalid credentials.' });
      }
      const row = result.rows[0];
      const profileJson: any = { ...(row.profile_json || {}) };
      const regularOk = Boolean(row.password_hash) && verifyPassword(rawPassword, row.password_hash);
      const rec = profileJson.securityRecovery;
      const recoveryValid =
        !regularOk &&
        rec &&
        rec.used !== true &&
        typeof rec.expiresAt === 'number' &&
        rec.expiresAt >= Date.now() &&
        Boolean(rec.hash) &&
        verifyPassword(rawPassword, rec.hash);

      if (!regularOk && !recoveryValid) {
        return res.status(401).json({ success: false, message: 'Invalid or expired credentials.' });
      }
      if (row.account_status === 'Suspended' || row.account_status === 'Blocked') {
        return res.status(403).json({ success: false, message: 'Account is suspended. Contact support.' });
      }

      if (recoveryValid) {
        profileJson.securityRecovery = { used: true, usedAt: new Date().toISOString(), expiresAt: 0, hash: '' };
        profileJson.mustChangePassword = true;
      } else if (profileJson.securityRecovery) {
        delete profileJson.securityRecovery;
      }
      await p.query(
        'UPDATE aspirants SET last_login_at = NOW(), profile_json = $2::jsonb WHERE id = $1',
        [row.id, JSON.stringify(profileJson)]
      );
      db.update((draft) => {
        const idx = draft.aspirants.findIndex((a: any) => a.id === row.id);
        if (idx !== -1) {
          draft.aspirants[idx] = { ...draft.aspirants[idx], ...profileJson };
        }
      });

      const { token, expiresAt } = createStudentToken(row.id, row.email);
      setStudentSessionCookie(req, res, token);
      return res.json({
        success: true,
        token,
        expiresAt,
        mustChangePassword: Boolean(profileJson.mustChangePassword),
        student: sanitizeStudent(profileJson),
      });
    }

    const aspirants = db.get().aspirants;
    const idx = aspirants.findIndex(
      (a: any) =>
        String(a.email || '').toLowerCase() === cleanLower ||
        String(a.phone || '') === cleanPhone ||
        String(a.username || '').toLowerCase() === cleanLower
    );
    if (idx === -1) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }
    const found: any = aspirants[idx];
    if (found?.adminControls?.accountStatus === 'Suspended' || found?.adminControls?.accountStatus === 'Blocked') {
      return res.status(403).json({ success: false, message: 'Account is suspended. Contact support.' });
    }

    const storedHash = String(found.passwordHash || found.password_hash || '');
    const regularOk = storedHash ? verifyPassword(rawPassword, storedHash) : false;
    const rec = found.securityRecovery;
    const recoveryValid =
      !regularOk &&
      rec &&
      rec.used !== true &&
      typeof rec.expiresAt === 'number' &&
      rec.expiresAt >= Date.now() &&
      Boolean(rec.hash) &&
      verifyPassword(rawPassword, rec.hash);

    if (!regularOk && !recoveryValid) {
      return res.status(401).json({ success: false, message: 'Invalid or expired credentials.' });
    }

    let updatedRecord: any = found;
    db.update((draft) => {
      const target = draft.aspirants[idx] as any;
      if (!target) return;
      if (recoveryValid) {
        target.securityRecovery = { used: true, usedAt: new Date().toISOString(), expiresAt: 0, hash: '' };
        target.mustChangePassword = true;
      } else if (target.securityRecovery) {
        delete target.securityRecovery;
      }
      target.lastLoginAt = new Date().toISOString();
      updatedRecord = target;
    });

    const { token, expiresAt } = createStudentToken(updatedRecord.id, updatedRecord.email || '');
    setStudentSessionCookie(req, res, token);
    return res.json({
      success: true,
      token,
      expiresAt,
      mustChangePassword: Boolean(updatedRecord.mustChangePassword),
      student: sanitizeStudent(updatedRecord),
    });
  } catch (err: any) {
    console.error('Student login error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Login failed.' });
  }
});

// POST /api/student/logout — Clear HttpOnly student session cookie
studentAuthRouter.post('/logout', (_req: Request, res: Response) => {
  res.clearCookie(STUDENT_SESSION_COOKIE, { path: '/' });
  return res.json({ success: true });
});

// POST /api/student/forgot-password — generates & emails a single-use expiring login credential (never stored or returned in plaintext)
studentAuthRouter.post('/forgot-password', recoveryRateLimit, async (req: Request, res: Response) => {
  try {
    const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return res.status(400).json({ success: false, message: 'Please enter a valid registered email address.' });
    }

    const genericSuccessMsg =
      'If an account is registered with that email address, a single-use temporary login credential has been sent (valid for 15 minutes).';

    let targetId = '';
    let targetName = 'Aspirant';
    let targetEmail = cleanEmail;

    if (isPostgresEnabled()) {
      const p = getPool();
      const found = await p.query(
        'SELECT id, name, email, account_status, profile_json FROM aspirants WHERE LOWER(email) = $1 LIMIT 1',
        [cleanEmail]
      );
      if (found.rows.length > 0) {
        const row = found.rows[0];
        if (row.account_status === 'Suspended' || row.account_status === 'Blocked') {
          return res.status(403).json({ success: false, message: 'Account is suspended. Contact support.' });
        }
        targetId = row.id;
        targetName = row.name || row.profile_json?.name || 'Aspirant';
        targetEmail = row.email || cleanEmail;
      }
    } else {
      const localMatch: any = db.get().aspirants.find(
        (a: any) => String(a.email || '').toLowerCase() === cleanEmail
      );
      if (localMatch) {
        targetId = localMatch.id;
        targetName = localMatch.name || 'Aspirant';
        targetEmail = localMatch.email || cleanEmail;
      }
    }

    if (!targetId) {
      return res.json({ success: true, message: genericSuccessMsg });
    }

    const tempCredential = generateSingleUseCredential();
    const recoveryRecord = {
      hash: hashPassword(tempCredential),
      expiresAt: Date.now() + RECOVERY_TTL_MS,
      used: false,
      createdAt: new Date().toISOString(),
    };

    if (isPostgresEnabled()) {
      const p = getPool();
      const rowRes = await p.query('SELECT profile_json FROM aspirants WHERE id = $1 LIMIT 1', [targetId]);
      const curProfile = rowRes.rows[0]?.profile_json || {};
      const nextProfile = { ...curProfile, securityRecovery: recoveryRecord };
      await p.query(
        'UPDATE aspirants SET profile_json = $2::jsonb, updated_at = NOW() WHERE id = $1',
        [targetId, JSON.stringify(nextProfile)]
      );
    }

    db.update((draft) => {
      const idx = draft.aspirants.findIndex((a: any) => a.id === targetId);
      if (idx !== -1) {
        (draft.aspirants[idx] as any).securityRecovery = recoveryRecord;
      }
    });

    const mailRes = await sendPasswordRecoveryEmail({
      to: targetEmail,
      name: targetName,
      tempCredential,
      expiresMinutes: 15,
    });

    if (!mailRes.sent) {
      console.warn(`[StudentAuth] Password recovery email could not be delivered (${mailRes.reason || 'mailer unavailable'}) for ${targetId}`);
      return res.status(503).json({
        success: false,
        message: 'Email delivery service is currently unavailable. Please configure SMTP/Resend or contact Notutorr support.',
      });
    }

    return res.json({
      success: true,
      message: genericSuccessMsg,
    });
  } catch (err: any) {
    console.error('Forgot password error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Password recovery failed.' });
  }
});

// POST /api/student/change-password — Authenticated password update (used after temporary recovery login & in My Profile)
studentAuthRouter.post('/change-password', requireStudentAuth, async (req: Request, res: Response) => {
  try {
    const studentId = (req as any).studentId as string;
    const currentPassword = String(req.body?.currentPassword || '');
    const newPassword = String(req.body?.newPassword || '');

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
    }

    let mustVerifyCurrent = true;
    let storedHash = '';

    if (isPostgresEnabled()) {
      const p = getPool();
      const found = await p.query('SELECT password_hash, profile_json FROM aspirants WHERE id = $1 LIMIT 1', [studentId]);
      if (found.rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Account not found.' });
      }
      storedHash = String(found.rows[0].password_hash || '');
      const forced = Boolean(found.rows[0].profile_json?.mustChangePassword);
      if (forced || !storedHash) {
        mustVerifyCurrent = false;
      }
      if (mustVerifyCurrent && (!currentPassword || !verifyPassword(currentPassword, storedHash))) {
        return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
      }

      const nextHash = hashPassword(newPassword);
      const nextProfile = { ...(found.rows[0].profile_json || {}), mustChangePassword: false };
      delete nextProfile.securityRecovery;

      await p.query(
        'UPDATE aspirants SET password_hash = $2, profile_json = $3::jsonb, updated_at = NOW() WHERE id = $1',
        [studentId, nextHash, JSON.stringify(nextProfile)]
      );
      db.update((draft) => {
        const idx = draft.aspirants.findIndex((a: any) => a.id === studentId);
        if (idx !== -1) {
          draft.aspirants[idx] = { ...draft.aspirants[idx], ...nextProfile, passwordHash: nextHash };
        }
      });
      return res.json({ success: true, mustChangePassword: false, student: sanitizeStudent(nextProfile) });
    }

    const idx = db.get().aspirants.findIndex((a: any) => a.id === studentId);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Account not found.' });
    }
    const localRec: any = db.get().aspirants[idx];
    storedHash = String(localRec.passwordHash || localRec.password_hash || '');
    if (Boolean(localRec.mustChangePassword) || !storedHash) {
      mustVerifyCurrent = false;
    }
    if (mustVerifyCurrent && (!currentPassword || !verifyPassword(currentPassword, storedHash))) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    }

    const nextHash = hashPassword(newPassword);
    let updated: any = null;
    db.update((draft) => {
      const rec = draft.aspirants[idx] as any;
      rec.passwordHash = nextHash;
      rec.mustChangePassword = false;
      delete rec.securityRecovery;
      rec.updatedAt = new Date().toISOString();
      updated = rec;
    });

    return res.json({ success: true, mustChangePassword: false, student: sanitizeStudent(updated) });
  } catch (err: any) {
    console.error('Change password error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update password.' });
  }
});

// GET /api/student/google/config — Public Google OAuth Client ID for native Gmail Account Chooser & One Tap
studentAuthRouter.get('/google/config', (_req: Request, res: Response) => {
  const clientId = (process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || '').trim();
  return res.json({
    success: true,
    configured: Boolean(clientId),
    clientId,
  });
});

// ============================================================================
// GMAIL OTP PASSWORDLESS SIGN-IN & REGISTRATION (SINGLE-USE 6-DIGIT HASHED OTP)
// ============================================================================
interface GmailOtpRecord {
  email: string;
  otpHash: string;
  expiresAt: number;
  lastSentAt: number;
  attempts: number;
}

const GMAIL_OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const GMAIL_OTP_RESEND_COOLDOWN_MS = 30 * 1000; // 30 seconds
const GMAIL_OTP_MAX_ATTEMPTS = 5;
const gmailOtpMemoryStore = new Map<string, GmailOtpRecord>();
let gmailOtpTableReady = false;

async function ensureGmailOtpTable(): Promise<boolean> {
  if (!isPostgresEnabled()) return false;
  if (gmailOtpTableReady) return true;
  try {
    await getPool().query(`
      CREATE TABLE IF NOT EXISTS public.gmail_auth_otps (
        email TEXT PRIMARY KEY,
        otp_hash TEXT NOT NULL,
        expires_at BIGINT NOT NULL,
        last_sent_at BIGINT NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 0,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      ALTER TABLE public.gmail_auth_otps ENABLE ROW LEVEL SECURITY;
    `);
    gmailOtpTableReady = true;
    return true;
  } catch {
    return false;
  }
}

async function getStoredGmailOtp(email: string): Promise<GmailOtpRecord | null> {
  if (await ensureGmailOtpTable()) {
    try {
      const r = await getPool().query(
        'SELECT email, otp_hash, expires_at, last_sent_at, attempts FROM public.gmail_auth_otps WHERE email = $1 LIMIT 1',
        [email]
      );
      if (r.rows[0]) {
        return {
          email: r.rows[0].email,
          otpHash: r.rows[0].otp_hash,
          expiresAt: Number(r.rows[0].expires_at),
          lastSentAt: Number(r.rows[0].last_sent_at),
          attempts: Number(r.rows[0].attempts || 0),
        };
      }
    } catch {
      // fall through to memory store
    }
  }
  return gmailOtpMemoryStore.get(email) || null;
}

async function saveStoredGmailOtp(rec: GmailOtpRecord): Promise<void> {
  gmailOtpMemoryStore.set(rec.email, rec);
  if (await ensureGmailOtpTable()) {
    await getPool()
      .query(
        `INSERT INTO public.gmail_auth_otps (email, otp_hash, expires_at, last_sent_at, attempts, updated_at)
         VALUES ($1,$2,$3,$4,$5,NOW())
         ON CONFLICT (email) DO UPDATE SET
           otp_hash = EXCLUDED.otp_hash,
           expires_at = EXCLUDED.expires_at,
           last_sent_at = EXCLUDED.last_sent_at,
           attempts = EXCLUDED.attempts,
           updated_at = NOW()`,
        [rec.email, rec.otpHash, rec.expiresAt, rec.lastSentAt, rec.attempts]
      )
      .catch(() => {});
  }
}

async function deleteStoredGmailOtp(email: string): Promise<void> {
  gmailOtpMemoryStore.delete(email);
  if (await ensureGmailOtpTable()) {
    await getPool()
      .query('DELETE FROM public.gmail_auth_otps WHERE email = $1', [email])
      .catch(() => {});
  }
}

// POST /api/student/gmail-otp/send — Sends 6-digit single-use verification OTP to user's Gmail
studentAuthRouter.post('/gmail-otp/send', authRateLimit, async (req: Request, res: Response) => {
  try {
    const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid Gmail address.' });
    }

    const existingOtp = await getStoredGmailOtp(cleanEmail);
    if (existingOtp && Date.now() - existingOtp.lastSentAt < GMAIL_OTP_RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil((GMAIL_OTP_RESEND_COOLDOWN_MS - (Date.now() - existingOtp.lastSentAt)) / 1000);
      return res.status(429).json({
        success: false,
        message: `Please wait ${waitSec}s before requesting another OTP.`,
        retryAfterSeconds: waitSec,
      });
    }

    let isExistingUser = false;
    if (isPostgresEnabled()) {
      const found = await getPool().query(
        'SELECT id, account_status FROM aspirants WHERE LOWER(email) = $1 LIMIT 1',
        [cleanEmail]
      );
      if (found.rows[0]) {
        if (found.rows[0].account_status === 'Suspended' || found.rows[0].account_status === 'Blocked') {
          return res.status(403).json({ success: false, message: 'This account is suspended. Please contact support.' });
        }
        isExistingUser = true;
      }
    } else {
      const localMatch: any = db.get().aspirants.find(
        (a: any) => String(a.email || '').trim().toLowerCase() === cleanEmail
      );
      if (localMatch) {
        if (localMatch?.adminControls?.accountStatus === 'Suspended' || localMatch?.adminControls?.accountStatus === 'Blocked') {
          return res.status(403).json({ success: false, message: 'This account is suspended. Please contact support.' });
        }
        isExistingUser = true;
      }
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const now = Date.now();
    await saveStoredGmailOtp({
      email: cleanEmail,
      otpHash: hashPassword(otp),
      expiresAt: now + GMAIL_OTP_TTL_MS,
      lastSentAt: now,
      attempts: 0,
    });

    const mailRes = await sendGmailLoginOtpEmail({
      to: cleanEmail,
      otp,
      expiresMinutes: 10,
      isExistingUser,
    });

    if (!mailRes.sent) {
      await deleteStoredGmailOtp(cleanEmail);
      return res.status(503).json({
        success: false,
        message: 'Could not deliver OTP email right now. Please try again in a moment.',
      });
    }

    return res.json({
      success: true,
      email: cleanEmail,
      isExistingUser,
      expiresMinutes: 10,
      message: `A 6-digit verification OTP has been sent to ${cleanEmail}.`,
    });
  } catch (err: any) {
    console.error('Gmail OTP send error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to send verification OTP.' });
  }
});

// POST /api/student/gmail-otp/verify — Verifies 6-digit OTP and logs into existing account or creates a new one
studentAuthRouter.post('/gmail-otp/verify', authRateLimit, async (req: Request, res: Response) => {
  try {
    const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
    const rawOtp = String(req.body?.otp || '').replace(/\s+/g, '').trim();
    const optionalName = String(req.body?.name || '').trim();

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ success: false, message: 'Valid Gmail address is required.' });
    }
    if (!/^\d{6}$/.test(rawOtp)) {
      return res.status(400).json({ success: false, message: 'Please enter the valid 6-digit OTP.' });
    }

    const stored = await getStoredGmailOtp(cleanEmail);
    if (!stored || stored.expiresAt < Date.now()) {
      if (stored) await deleteStoredGmailOtp(cleanEmail);
      return res.status(400).json({ success: false, message: 'OTP has expired or was not requested. Please request a new OTP.' });
    }
    if (stored.attempts >= GMAIL_OTP_MAX_ATTEMPTS) {
      await deleteStoredGmailOtp(cleanEmail);
      return res.status(429).json({ success: false, message: 'Too many incorrect OTP attempts. Please request a new OTP.' });
    }

    if (!verifyPassword(rawOtp, stored.otpHash)) {
      await saveStoredGmailOtp({ ...stored, attempts: stored.attempts + 1 });
      const remaining = Math.max(0, GMAIL_OTP_MAX_ATTEMPTS - (stored.attempts + 1));
      return res.status(401).json({
        success: false,
        message: remaining > 0 ? `Incorrect OTP. ${remaining} attempt(s) remaining.` : 'Too many incorrect attempts. Please request a new OTP.',
      });
    }

    // Consume OTP immediately (single-use)
    await deleteStoredGmailOtp(cleanEmail);

    const derivedName =
      optionalName ||
      cleanEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (ch) => ch.toUpperCase())
        .trim() ||
      'Aspirant';

    if (isPostgresEnabled()) {
      const p = getPool();
      const existing = await p.query(
        'SELECT id, email, account_status, profile_json FROM aspirants WHERE LOWER(email) = $1 LIMIT 1',
        [cleanEmail]
      );
      if (existing.rows.length > 0) {
        const row = existing.rows[0];
        if (row.account_status === 'Suspended' || row.account_status === 'Blocked') {
          return res.status(403).json({ success: false, message: 'Account is suspended. Contact support.' });
        }
        await p.query('UPDATE aspirants SET last_login_at = NOW() WHERE id = $1', [row.id]);
        const { token, expiresAt } = createStudentToken(row.id, row.email);
        setStudentSessionCookie(req, res, token);
        return res.json({
          success: true,
          isNewAccount: false,
          token,
          expiresAt,
          student: sanitizeStudent(row.profile_json),
        });
      }

      const id = `asp-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      const { code: registrationCode } = await allocateNextRegistrationCode();
      const profileJson = {
        id,
        registrationCode,
        uniqueUserCode: registrationCode,
        username: cleanEmail.split('@')[0].replace(/[^a-z0-9_.-]/g, '').toLowerCase(),
        name: derivedName,
        email: cleanEmail,
        phone: '',
        avatarUrl: '',
        enrolledDate: new Date().toISOString().split('T')[0],
        membership: { plan: 'Free', status: 'Active', billingCycle: 'Monthly', autoSubscription: false },
        upscCseDetails: { targetYear: 2027, targetExam: '', optionalSubject: 'Geography Optional' },
        adminControls: { accountStatus: 'Active' },
        personalMentorship: { hasJoined: false },
      };

      await p.query(
        `INSERT INTO aspirants (id, name, phone, email, avatar_url, plan, membership_status, billing_cycle, auto_subscription, account_status, target_year, optional_subject, mentorship_joined, password_hash, last_login_at, profile_json, created_at, updated_at)
         VALUES ($1,$2,'',$3,'','Free','Active','Monthly',false,'Active',2027,'Geography Optional',false,'',NOW(),$4::jsonb,NOW(),NOW())`,
        [id, profileJson.name, cleanEmail, JSON.stringify(profileJson)]
      );
      db.update((draft) => {
        draft.aspirants.unshift(profileJson as any);
      });
      await syncUserRegistrationToProfile({
        id,
        name: profileJson.name,
        email: cleanEmail,
        avatarUrl: '',
        plan: 'Free',
        targetYear: 2027,
        optionalSubject: 'Geography Optional',
        platform: 'Gmail OTP',
        registrationCode,
      });

      sendRegistrationNotifications({
        registrationCode,
        name: profileJson.name,
        email: cleanEmail,
        username: profileJson.username,
        targetYear: 2027,
        optionalSubject: 'Geography Optional',
        platform: 'Gmail OTP',
        registeredAt: new Date().toISOString(),
      }).catch(() => {});

      const { token, expiresAt } = createStudentToken(id, cleanEmail);
      setStudentSessionCookie(req, res, token);
      return res.status(201).json({
        success: true,
        isNewAccount: true,
        token,
        expiresAt,
        registrationCode,
        student: sanitizeStudent(profileJson),
      });
    }

    const existingLocal = db.get().aspirants.find(
      (a: any) => String(a.email || '').trim().toLowerCase() === cleanEmail
    );
    if (existingLocal) {
      const { token, expiresAt } = createStudentToken(existingLocal.id, cleanEmail);
      setStudentSessionCookie(req, res, token);
      return res.json({
        success: true,
        isNewAccount: false,
        token,
        expiresAt,
        student: sanitizeStudent(existingLocal),
      });
    }

    const id = `asp-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const { code: registrationCode } = await allocateNextRegistrationCode();
    const profileJson = {
      id,
      registrationCode,
      uniqueUserCode: registrationCode,
      username: cleanEmail.split('@')[0].replace(/[^a-z0-9_.-]/g, '').toLowerCase(),
      name: derivedName,
      email: cleanEmail,
      phone: '',
      avatarUrl: '',
      enrolledDate: new Date().toISOString().split('T')[0],
      membership: { plan: 'Free', status: 'Active', billingCycle: 'Monthly', autoSubscription: false },
      upscCseDetails: { targetYear: 2027, targetExam: '', optionalSubject: 'Geography Optional' },
      adminControls: { accountStatus: 'Active' },
      personalMentorship: { hasJoined: false },
    };
    db.update((draft) => {
      draft.aspirants.unshift(profileJson as any);
    });
    const { token, expiresAt } = createStudentToken(id, cleanEmail);
    setStudentSessionCookie(req, res, token);
    return res.status(201).json({
      success: true,
      isNewAccount: true,
      token,
      expiresAt,
      registrationCode,
      student: sanitizeStudent(profileJson),
    });
  } catch (err: any) {
    console.error('Gmail OTP verify error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'OTP verification failed.' });
  }
});

// POST /api/student/google — Sign in or Register with Google (Gmail)
studentAuthRouter.post('/google', authRateLimit, async (req: Request, res: Response) => {
  try {
    const { idToken, accessToken } = req.body || {};
    if (!idToken && !accessToken) {
      return res.status(400).json({
        success: false,
        message: 'A valid Google sign-in token is required.',
      });
    }
    let verifiedEmail = '';
    let verifiedName = '';
    let verifiedAvatar = '';

    if (accessToken) {
      const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${String(accessToken)}` },
      });
      if (!userInfoRes.ok) {
        return res.status(401).json({ success: false, message: 'Invalid Google access token.' });
      }
      const info: any = await userInfoRes.json();
      if (info.email_verified === false || String(info.email_verified).toLowerCase() === 'false') {
        return res.status(401).json({ success: false, message: 'Google email address is not verified.' });
      }
      verifiedEmail = String(info.email || '').trim().toLowerCase();
      verifiedName = String(info.name || verifiedEmail.split('@')[0] || 'Aspirant').trim();
      verifiedAvatar = String(info.picture || '').trim();
    } else if (idToken) {
      const tokenInfoRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(String(idToken))}`);
      if (!tokenInfoRes.ok) {
        return res.status(401).json({ success: false, message: 'Invalid Google sign-in token.' });
      }
      const info: any = await tokenInfoRes.json();
      const expectedClientId = (process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || '').trim();
      if (expectedClientId && info.aud && String(info.aud).trim() !== expectedClientId) {
        return res.status(401).json({ success: false, message: 'Google token audience mismatch.' });
      }
      if (info.email_verified === false || String(info.email_verified).toLowerCase() === 'false') {
        return res.status(401).json({ success: false, message: 'Google email address is not verified.' });
      }
      verifiedEmail = String(info.email || '').trim().toLowerCase();
      verifiedName = String(info.name || verifiedEmail.split('@')[0] || 'Aspirant').trim();
      verifiedAvatar = String(info.picture || '').trim();
    }

    if (!verifiedEmail) {
      return res.status(400).json({ success: false, message: 'Google email verification failed.' });
    }

    if (isPostgresEnabled()) {
      const p = getPool();
      const existing = await p.query(
        'SELECT id, email, account_status, profile_json FROM aspirants WHERE LOWER(email) = $1 LIMIT 1',
        [verifiedEmail]
      );
      if (existing.rows.length > 0) {
        const row = existing.rows[0];
        if (row.account_status === 'Suspended' || row.account_status === 'Blocked') {
          return res.status(403).json({ success: false, message: 'Account is suspended. Contact support.' });
        }
        await p.query('UPDATE aspirants SET last_login_at = NOW() WHERE id = $1', [row.id]);
        const { token, expiresAt } = createStudentToken(row.id, row.email);
        setStudentSessionCookie(req, res, token);
        return res.json({ success: true, token, expiresAt, student: sanitizeStudent(row.profile_json) });
      }

      const id = `asp-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      const { code: registrationCode } = await allocateNextRegistrationCode();
      const profileJson = {
        id,
        registrationCode,
        uniqueUserCode: registrationCode,
        username: verifiedEmail.split('@')[0].replace(/[^a-z0-9_.-]/g, '').toLowerCase(),
        name: verifiedName || verifiedEmail.split('@')[0],
        email: verifiedEmail,
        phone: '',
        avatarUrl: verifiedAvatar,
        enrolledDate: new Date().toISOString().split('T')[0],
        membership: { plan: 'Free', status: 'Active', billingCycle: 'Monthly', autoSubscription: false },
        upscCseDetails: { targetYear: 2027, targetExam: '', optionalSubject: 'Geography Optional' },
        adminControls: { accountStatus: 'Active' },
        personalMentorship: { hasJoined: false },
      };

      await p.query(
        `INSERT INTO aspirants (id, name, phone, email, avatar_url, plan, membership_status, billing_cycle, auto_subscription, account_status, target_year, optional_subject, mentorship_joined, password_hash, last_login_at, profile_json, created_at, updated_at)
         VALUES ($1,$2,'',$3,$4,'Free','Active','Monthly',false,'Active',2027,'PSIR',false,'',NOW(),$5::jsonb,NOW(),NOW())`,
        [id, profileJson.name, verifiedEmail, verifiedAvatar, JSON.stringify(profileJson)]
      );
      db.update((draft) => {
        draft.aspirants.unshift(profileJson as any);
      });
      await syncUserRegistrationToProfile({
        id,
        name: profileJson.name,
        email: verifiedEmail,
        avatarUrl: verifiedAvatar,
        plan: 'Free',
        targetYear: 2027,
        optionalSubject: 'PSIR',
        platform: 'Google OAuth',
        registrationCode,
      });

      const mailResult = await sendRegistrationNotifications({
        registrationCode,
        name: profileJson.name,
        email: verifiedEmail,
        username: profileJson.username,
        targetYear: 2027,
        optionalSubject: 'PSIR',
        platform: 'Google OAuth',
        registeredAt: new Date().toISOString(),
      }).catch((err) => {
        console.error('Google registration notification error:', err);
        return {
          adminEmail: { sent: false, provider: 'none' as const },
          userEmail: { sent: false, provider: 'none' as const },
        };
      });

      const { token, expiresAt } = createStudentToken(id, verifiedEmail);
      setStudentSessionCookie(req, res, token);
      return res.status(201).json({
        success: true,
        token,
        expiresAt,
        registrationCode,
        notification: {
          title: 'Registration Successful',
          message: `Welcome to Notutorr Study Space! Your registration code is ${registrationCode}.`,
          registrationCode,
          adminEmailSent: mailResult.adminEmail.sent,
          userEmailSent: mailResult.userEmail.sent,
        },
        student: sanitizeStudent(profileJson),
      });
    }

    const existingLocal = db.get().aspirants.find(
      (a: any) => String(a.email || '').trim().toLowerCase() === verifiedEmail
    ) as any;
    if (existingLocal) {
      if (existingLocal.adminControls?.accountStatus === 'Suspended' || existingLocal.adminControls?.accountStatus === 'Blocked') {
        return res.status(403).json({ success: false, message: 'Account is suspended. Contact support.' });
      }
      db.update((draft) => {
        const rec = draft.aspirants.find((a: any) => a.id === existingLocal.id) as any;
        if (rec) rec.lastLoginAt = new Date().toISOString();
      });
      const { token, expiresAt } = createStudentToken(existingLocal.id, existingLocal.email);
      return res.json({ success: true, token, expiresAt, student: sanitizeStudent(existingLocal) });
    }

    const id = `asp-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const { code: registrationCode } = await allocateNextRegistrationCode();
    const profileJson = {
      id,
      registrationCode,
      uniqueUserCode: registrationCode,
      username: verifiedEmail.split('@')[0].replace(/[^a-z0-9_.-]/g, '').toLowerCase(),
      name: verifiedName || verifiedEmail.split('@')[0],
      email: verifiedEmail,
      phone: '',
      avatarUrl: verifiedAvatar,
      enrolledDate: new Date().toISOString().split('T')[0],
      membership: { plan: 'Free', status: 'Active', billingCycle: 'Monthly', autoSubscription: false },
      upscCseDetails: { targetYear: 2027, targetExam: '', optionalSubject: 'Geography Optional' },
      adminControls: { accountStatus: 'Active' },
      personalMentorship: { hasJoined: false },
      mustChangePassword: false,
      lastLoginAt: new Date().toISOString(),
    };
    db.update((draft) => {
      draft.aspirants.unshift(profileJson as any);
    });
    const mailResult = await sendRegistrationNotifications({
      registrationCode,
      name: profileJson.name,
      email: verifiedEmail,
      username: profileJson.username,
      targetYear: 2027,
      optionalSubject: 'PSIR',
      platform: 'Google OAuth',
      registeredAt: new Date().toISOString(),
    }).catch((err) => {
      console.error('Google registration notification error:', err);
      return {
        adminEmail: { sent: false, provider: 'none' as const },
        userEmail: { sent: false, provider: 'none' as const },
      };
    });
    const { token, expiresAt } = createStudentToken(id, verifiedEmail);
    return res.status(201).json({
      success: true,
      token,
      expiresAt,
      registrationCode,
      notification: {
        title: 'Registration Successful',
        message: `Welcome to Notutorr Study Space! Your registration code is ${registrationCode}.`,
        registrationCode,
        adminEmailSent: mailResult.adminEmail.sent,
        userEmailSent: mailResult.userEmail.sent,
      },
      student: sanitizeStudent(profileJson),
    });
  } catch (err: any) {
    console.error('Google auth error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Google authentication failed.' });
  }
});

// GET /api/student/me
studentAuthRouter.get('/me', async (req: Request, res: Response) => {
  try {
    const token = extractStudentToken(req);
    const session = token ? verifyStudentToken(token) : null;
    if (!session) {
      return res.status(401).json({ success: false, authenticated: false });
    }

    if (isPostgresEnabled()) {
      const p = getPool();
      const result = await p.query('SELECT plan, membership_status, profile_json FROM aspirants WHERE id = $1 LIMIT 1', [
        session.sub,
      ]);
      if (result.rows.length === 0) {
        return res.status(404).json({ success: false, authenticated: false });
      }
      const row = result.rows[0];
      return res.json({
        success: true,
        authenticated: true,
        plan: row.plan,
        membershipStatus: row.membership_status,
        student: sanitizeStudent(row.profile_json),
      });
    }

    const found = db.get().aspirants.find((a: any) => a.id === session.sub);
    return res.json({
      success: true,
      authenticated: Boolean(found),
      plan: found?.membership?.plan || 'Free',
      student: sanitizeStudent(found || null),
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to fetch profile.' });
  }
});

// PUT /api/student/profile — Authenticated student profile update (never allows plan self-elevation)
studentAuthRouter.put('/profile', requireStudentAuth, async (req: Request, res: Response) => {
  try {
    const targetId = String((req as any).studentId || '').trim();
    const sessionEmail = String((req as any).studentEmail || '').trim().toLowerCase();
    const body = req.body || {};
    const cleanEmail = sessionEmail || (body.email ? String(body.email).trim().toLowerCase() : '');
    if (body.avatarUrl !== undefined && !isSafeMediaUrl(body.avatarUrl)) {
      return res.status(400).json({ success: false, message: 'Invalid avatar URL or image format.' });
    }
    const rawPhone = body.phone ?? body.mobileNumber ?? body.mobile ?? '';
    const cleanPhone = rawPhone ? String(rawPhone).trim().replace(/\s+/g, '') : '';
    const cleanName = body.name ? String(body.name).trim() : '';
    const cleanTargetExam = body.targetExam ? String(body.targetExam).trim() : '';
    const yearMatch = String(body.attemptTarget || body.examTarget || body.targetYear || body.yearOfAppearing || '').match(/\b(20\d{2})\b/);
    const parsedYear = yearMatch ? Number(yearMatch[1]) : 2027;

    let updatedStudent: any = null;
    db.update((draft) => {
      const idx = draft.aspirants.findIndex((a: any) =>
        (targetId && a.id === targetId) ||
        (cleanEmail && String(a.email || '').toLowerCase() === cleanEmail)
      );

      if (idx !== -1) {
        const cur: any = draft.aspirants[idx];
        updatedStudent = {
          ...cur,
          name: cleanName || cur.name,
          email: cleanEmail || cur.email,
          phone: cleanPhone || cur.phone,
          avatarUrl: body.avatarUrl !== undefined ? body.avatarUrl : cur.avatarUrl,
          membership: cur.membership || { plan: 'Free', status: 'Active', billingCycle: 'Monthly', autoSubscription: false },
          upscCseDetails: {
            ...(cur.upscCseDetails || {}),
            targetYear: parsedYear,
            yearOfAppearing: parsedYear,
            targetExam: cleanTargetExam || cur.upscCseDetails?.targetExam || 'UPSC',
            optionalSubject: body.optionalSubject || cur.upscCseDetails?.optionalSubject || 'Geography Optional',
            examTarget: body.examTarget || cur.upscCseDetails?.examTarget,
            attemptTarget: body.attemptTarget || cur.upscCseDetails?.attemptTarget,
            medium: body.medium || cur.upscCseDetails?.medium,
            category: body.category || cur.upscCseDetails?.category,
            state: body.state || cur.upscCseDetails?.state,
            mentorName: body.mentorName || cur.upscCseDetails?.mentorName,
          },
          updatedAt: new Date().toISOString(),
        };
        draft.aspirants[idx] = updatedStudent;
      } else if (cleanName || cleanEmail) {
        const newId = targetId || `asp-${Date.now()}`;
        const now = new Date().toISOString();
        updatedStudent = {
          id: newId,
          sNo: draft.aspirants.length + 1,
          name: cleanName || 'Aspirant',
          phone: cleanPhone,
          email: cleanEmail,
          avatarUrl: body.avatarUrl || '',
          enrolledDate: now,
          membership: {
            plan: 'Free',
            status: 'Active',
            billingCycle: 'Monthly',
            autoSubscription: false,
          },
          adminControls: { accountStatus: 'Active', loginBlocked: false },
          upscCseDetails: {
            targetYear: parsedYear,
            yearOfAppearing: parsedYear,
            targetExam: cleanTargetExam || 'UPSC',
            optionalSubject: body.optionalSubject || 'Geography Optional',
            examTarget: body.examTarget || 'UPSC CSE',
            attemptTarget: body.attemptTarget || '1st Attempt',
            medium: body.medium || 'English',
            category: body.category || 'General',
            state: body.state || '',
            mentorName: body.mentorName || '',
          },
          studyProgress: { overallSyllabusPercent: 0, totalHoursLogged: 0, streakDays: 0 },
          mentorship: { joined: false },
          updatedAt: now,
        };
        draft.aspirants.unshift(updatedStudent);
      }
    });

    if (!updatedStudent) {
      return res.status(400).json({ success: false, message: 'Profile name or email is required.' });
    }

    if (isPostgresEnabled()) {
      const p = getPool();
      await p.query(
        `INSERT INTO aspirants (id, name, phone, email, avatar_url, plan, membership_status, billing_cycle, auto_subscription, account_status, target_year, optional_subject, mentorship_joined, profile_json, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,'Active','Monthly',false,'Active',$7,$8,false,$9::jsonb,NOW())
         ON CONFLICT (id) DO UPDATE SET
           name=EXCLUDED.name, phone=EXCLUDED.phone, email=EXCLUDED.email, avatar_url=EXCLUDED.avatar_url,
           plan=EXCLUDED.plan, target_year=EXCLUDED.target_year, optional_subject=EXCLUDED.optional_subject,
           profile_json=EXCLUDED.profile_json, updated_at=NOW()`,
        [
          updatedStudent.id,
          updatedStudent.name,
          updatedStudent.phone || '',
          updatedStudent.email || '',
          updatedStudent.avatarUrl || '',
          updatedStudent.membership?.plan || 'Free',
          parsedYear,
          updatedStudent.upscCseDetails?.optionalSubject || 'PSIR',
          JSON.stringify(updatedStudent),
        ]
      );
      await syncUserRegistrationToProfile({
        id: updatedStudent.id,
        name: updatedStudent.name,
        email: updatedStudent.email || '',
        phone: updatedStudent.phone || '',
        avatarUrl: updatedStudent.avatarUrl || '',
        plan: updatedStudent.membership?.plan || 'Free',
        targetYear: parsedYear,
        optionalSubject: updatedStudent.upscCseDetails?.optionalSubject || 'Geography Optional',
        state: updatedStudent.upscCseDetails?.state || '',
        attemptTarget: updatedStudent.upscCseDetails?.attemptTarget || '',
        registrationCode: updatedStudent.registrationCode || updatedStudent.uniqueUserCode || undefined,
        platform: 'Web App',
      });
    }

    return res.json({ success: true, student: sanitizeStudent(updatedStudent) });
  } catch (err: any) {
    console.error('Student profile update error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update profile.' });
  }
});

// PUT /api/student/exam-preferences — Save single active exam preference for user
studentAuthRouter.put('/exam-preferences', requireStudentAuth, async (req: Request, res: Response) => {
  try {
    const studentId = (req as any).studentId as string;
    const body = req.body || {};
    const resolvedExam = await examManagementStore.resolveActiveExam(
      body.activeExam ?? body.examId ?? body.targetExam
    );
    if (!resolvedExam) {
      return res.status(400).json({
        success: false,
        message: 'Selected examination is currently inactive or invalid. Please choose an enabled examination.',
      });
    }

    const activeExam = resolvedExam.id;
    const targetShort = resolvedExam.code;
    const examPreferences = {
      activeExam,
      prepMode: 'single' as const,
      enrolledExams: [activeExam],
      updatedAt: new Date().toISOString(),
    };

    let updatedStudent: any = null;
    if (isPostgresEnabled()) {
      const p = getPool();
      const curRes = await p.query('SELECT profile_json FROM aspirants WHERE id = $1 LIMIT 1', [studentId]);
      if (curRes.rows.length > 0) {
        const curProfile = curRes.rows[0].profile_json || {};
        const yr = Number(curProfile?.upscCseDetails?.targetYear || 2027);
        const nextProfile = {
          ...curProfile,
          examPreferences,
          upscCseDetails: {
            ...(curProfile.upscCseDetails || {}),
            targetExam: targetShort,
            examTarget: targetShort === 'UPSC' ? `UPSC CSE ${yr}` : `${resolvedExam.shortLabel || targetShort} (${yr})`,
          },
          updatedAt: new Date().toISOString(),
        };
        await p.query(
          'UPDATE aspirants SET profile_json = $2::jsonb, updated_at = NOW() WHERE id = $1',
          [studentId, JSON.stringify(nextProfile)]
        );
        updatedStudent = nextProfile;
      }
      await p.query(
        `INSERT INTO public.aspirant_exam_workspaces (student_id, active_exam, preparation_mode, combined_pair, secondary_exam, enrolled_exams, updated_at)
         VALUES ($1, $2, 'single', NULL, NULL, $3::jsonb, NOW())
         ON CONFLICT (student_id) DO UPDATE SET
           active_exam = EXCLUDED.active_exam,
           preparation_mode = 'single',
           combined_pair = NULL,
           secondary_exam = NULL,
           enrolled_exams = EXCLUDED.enrolled_exams,
           updated_at = NOW()`,
        [studentId, activeExam, JSON.stringify([activeExam])]
      ).catch(() => {});
    }

    db.update((draft) => {
      const idx = draft.aspirants.findIndex((a: any) => a.id === studentId);
      if (idx !== -1) {
        const rec: any = draft.aspirants[idx];
        const yr = Number(rec?.upscCseDetails?.targetYear || 2027);
        rec.examPreferences = examPreferences;
        rec.upscCseDetails = {
          ...(rec.upscCseDetails || {}),
          targetExam: targetShort,
          examTarget: targetShort === 'UPSC' ? `UPSC CSE ${yr}` : `${resolvedExam.shortLabel || targetShort} (${yr})`,
        };
        rec.updatedAt = new Date().toISOString();
        updatedStudent = rec;
      }
    });

    return res.json({
      success: true,
      examPreferences,
      student: updatedStudent ? sanitizeStudent(updatedStudent) : undefined,
    });
  } catch (err: any) {
    console.error('Exam preferences update error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update exam preferences.' });
  }
});
