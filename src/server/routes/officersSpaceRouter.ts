import { Router, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { getOptionalStudentId, isSafeMediaUrl, requireStudentAuth } from './studentAuthRouter';

export const officersSpaceRouter = Router();

// Enforce authenticated student token across all non-admin Officers Space routes (mutations + private reads + directory)
officersSpaceRouter.use((req: Request, res: Response, next) => {
  if (req.path.startsWith('/admin')) {
    return next(); // Already protected by requireAdminAuth in server.ts
  }
  return requireStudentAuth(req, res, next);
});

// Prevent 500 getPool() failures across Officers Space endpoints when Postgres is unavailable
officersSpaceRouter.use((req: Request, res: Response, next) => {
  if (isPostgresEnabled() || req.path === '/upload-image') {
    return next();
  }
  if (req.method === 'GET') {
    if (req.path === '/discovery') {
      return res.json({ success: true, data: { trending: [], hashtags: [], members: [] } });
    }
    if (req.path === '/feed' || req.path === '/drafts' || req.path === '/notifications') {
      return res.json({ success: true, data: [] });
    }
    return res.json({ success: true, data: null });
  }
  return res.json({ success: true, source: 'local-fallback' });
});

let schemaReady = false;
async function ensureOfficersSchema() {
  if (schemaReady || !isPostgresEnabled()) return;
  const p = getPool();
  await p.query(`
    CREATE TABLE IF NOT EXISTS officers_categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT DEFAULT '',
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      display_order INTEGER NOT NULL DEFAULT 0
    );
    INSERT INTO officers_categories (id, name, slug, description, display_order) VALUES
      ('cat-gs', 'General Studies', 'general-studies', 'Integrated GS Papers 1-4 preparation', 1),
      ('cat-prelims', 'Prelims', 'prelims', 'Prelims strategy, CSAT & MCQ techniques', 2),
      ('cat-mains', 'Mains', 'mains', 'Mains answer writing & value addition', 3),
      ('cat-geog-opt', 'Geography Optional', 'geography-optional', 'Geography optional paper I & II', 4),
      ('cat-history', 'History', 'history', 'Ancient, Medieval, Modern & World History', 5),
      ('cat-polity', 'Polity', 'polity', 'Constitution, Governance & Parliamentary affairs', 6),
      ('cat-economy', 'Economy', 'economy', 'Indian Economy, Budget & Economic Survey', 7),
      ('cat-env', 'Environment', 'environment', 'Ecology, Biodiversity & Climate Change', 8),
      ('cat-scitech', 'Science and Technology', 'science-and-technology', 'Space, Biotech, AI & Defence', 9),
      ('cat-ir', 'International Relations', 'international-relations', 'Foreign Policy, Global Summits & Geopolitics', 10),
      ('cat-ca', 'Current Affairs', 'current-affairs', 'Daily news analysis, PIB & editorials', 11),
      ('cat-essay', 'Essay', 'essay', 'Philosophical & thematic essay discussions', 12),
      ('cat-ethics', 'Ethics', 'ethics', 'GS-4 Ethics, Integrity & Case Studies', 13),
      ('cat-interview', 'Interview', 'interview', 'DAF & Personality Test preparation', 14),
      ('cat-strategy', 'Preparation Strategy', 'preparation-strategy', 'Timetables, booklists & revision plans', 15),
      ('cat-motivation', 'Motivation', 'motivation', 'Consistency, burnout recovery & peer support', 16),
      ('cat-general', 'General Discussion', 'general-discussion', 'Open civil services community discussions', 17),
      ('cat-appsc', 'APPSC Group I', 'appsc-group-1', 'APPSC Group I screening, mains & state affairs', 18),
      ('cat-tgpsc', 'TGPSC Group I', 'tgpsc-group-1', 'TGPSC Group I prelims, Telangana history & mains', 19),
      ('cat-combined', 'Combined Prep', 'combined-preparation', 'Combined UPSC + State Group I strategy', 20)
    ON CONFLICT (id) DO NOTHING;

    CREATE TABLE IF NOT EXISTS officers_profiles (
      id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE NOT NULL,
      username TEXT UNIQUE NOT NULL,
      avatar_url TEXT DEFAULT '',
      bio TEXT DEFAULT '',
      prep_category TEXT DEFAULT 'CSE 2027',
      optional_subject TEXT DEFAULT '',
      account_status TEXT NOT NULL DEFAULT 'active',
      restricted_until TIMESTAMPTZ,
      violation_count INTEGER NOT NULL DEFAULT 0,
      privacy_settings JSONB NOT NULL DEFAULT '{"visibility":"public","whoCanReply":"everyone","whoCanMention":"everyone"}'::jsonb,
      notification_settings JSONB NOT NULL DEFAULT '{"likes":true,"replies":true,"mentions":true,"followers":true,"reposts":true}'::jsonb,
      content_preferences JSONB NOT NULL DEFAULT '{"preferredCategories":[]}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS officers_posts (
      id TEXT PRIMARY KEY,
      author_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
      title TEXT DEFAULT '',
      content TEXT NOT NULL,
      category_id TEXT REFERENCES officers_categories(id) ON DELETE SET NULL,
      post_type TEXT NOT NULL DEFAULT 'post',
      hashtags JSONB NOT NULL DEFAULT '[]'::jsonb,
      mentions JSONB NOT NULL DEFAULT '[]'::jsonb,
      status TEXT NOT NULL DEFAULT 'published',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS officers_post_images (
      id TEXT PRIMARY KEY,
      post_id TEXT NOT NULL REFERENCES officers_posts(id) ON DELETE CASCADE,
      image_url TEXT NOT NULL,
      display_order INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS officers_comments (
      id TEXT PRIMARY KEY,
      post_id TEXT NOT NULL REFERENCES officers_posts(id) ON DELETE CASCADE,
      author_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
      parent_comment_id TEXT REFERENCES officers_comments(id) ON DELETE CASCADE,
      content TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'published',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS officers_comment_images (
      id TEXT PRIMARY KEY,
      comment_id TEXT NOT NULL REFERENCES officers_comments(id) ON DELETE CASCADE,
      image_url TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS officers_likes (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
      target_type TEXT NOT NULL CHECK (target_type IN ('post', 'comment')),
      target_id TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (user_id, target_type, target_id)
    );
    CREATE TABLE IF NOT EXISTS officers_follows (
      id TEXT PRIMARY KEY,
      follower_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
      following_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (follower_id, following_id)
    );
    CREATE TABLE IF NOT EXISTS officers_bookmarks (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
      post_id TEXT NOT NULL REFERENCES officers_posts(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (user_id, post_id)
    );
    CREATE TABLE IF NOT EXISTS officers_reposts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
      post_id TEXT NOT NULL REFERENCES officers_posts(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (user_id, post_id)
    );
    CREATE TABLE IF NOT EXISTS officers_reports (
      id TEXT PRIMARY KEY,
      reporter_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
      reported_user_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
      post_id TEXT,
      comment_id TEXT,
      report_category TEXT NOT NULL,
      explanation TEXT DEFAULT '',
      evidence_url TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS officers_moderation_cases (
      id TEXT PRIMARY KEY,
      reported_user_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
      case_status TEXT NOT NULL DEFAULT 'pending',
      unique_report_count INTEGER NOT NULL DEFAULT 0,
      violation_number INTEGER NOT NULL DEFAULT 0,
      moderator_id TEXT DEFAULT '',
      decision TEXT DEFAULT '',
      user_explanation TEXT DEFAULT '',
      appeal_text TEXT DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      resolved_at TIMESTAMPTZ
    );
    CREATE TABLE IF NOT EXISTS officers_moderation_history (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
      case_id TEXT,
      action TEXT NOT NULL,
      reason TEXT DEFAULT '',
      moderator_id TEXT NOT NULL DEFAULT 'admin',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS officers_notifications (
      id TEXT PRIMARY KEY,
      recipient_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
      actor_id TEXT,
      notification_type TEXT NOT NULL,
      target_id TEXT DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      is_read BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS officers_user_blocks (
      id TEXT PRIMARY KEY,
      blocker_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
      blocked_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (blocker_id, blocked_id)
    );
    CREATE TABLE IF NOT EXISTS officers_user_mutes (
      id TEXT PRIMARY KEY,
      muter_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
      muted_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (muter_id, muted_id)
    );
    CREATE TABLE IF NOT EXISTS officers_drafts (
      id TEXT PRIMARY KEY,
      author_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
      title TEXT DEFAULT '',
      content TEXT DEFAULT '',
      category_id TEXT DEFAULT '',
      hashtags JSONB NOT NULL DEFAULT '[]'::jsonb,
      images JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  schemaReady = true;

  // Self-heal any legacy /uploads/officers/... avatar URLs wiped by ephemeral deployments
  try {
    const stale = await p.query(
      "SELECT id, user_id, username, avatar_url FROM officers_profiles WHERE avatar_url LIKE '/uploads/%'"
    );
    for (const row of stale.rows) {
      const rel = String(row.avatar_url || '').replace(/^\/+/, '');
      const localPath = path.resolve(process.cwd(), 'data', rel);
      if (fs.existsSync(localPath)) continue;

      let replacement = '';
      try {
        const asp = await p.query("SELECT payload->>'avatarUrl' AS av FROM aspirants WHERE id = $1 LIMIT 1", [row.user_id]);
        const av = String(asp.rows[0]?.av || '').trim();
        if (av && !av.startsWith('/uploads/') && isSafeMediaUrl(av, true)) {
          replacement = av;
        }
      } catch {
        // ignore aspirants lookup errors
      }
      if (!replacement) {
        replacement = buildDefaultAvatarSvg(row.username || 'Aspirant');
      }
      await p.query('UPDATE officers_profiles SET avatar_url = $1, updated_at = NOW() WHERE id = $2', [
        replacement,
        row.id,
      ]);
    }
  } catch {
    // non-fatal migration cleanup
  }
}

const AVATAR_COLORS = ['#008C95', '#258FD0', '#7C3AED', '#059669', '#D97706', '#E11D48'];

function sanitizeText(raw: any): string {
  return String(raw || '').replace(/<[^>]*>/g, '').trim();
}

function buildDefaultAvatarSvg(username: string): string {
  const clean = String(username || 'AS').replace(/[^a-zA-Z0-9_]/g, '') || 'AS';
  let hash = 0;
  for (let i = 0; i < clean.length; i++) hash = (hash + clean.charCodeAt(i)) % AVATAR_COLORS.length;
  const color = AVATAR_COLORS[hash];
  const initials = clean.slice(0, 2).toUpperCase();
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" rx="40" fill="${color}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#fff" font-family="sans-serif" font-size="28" font-weight="bold">${initials}</text></svg>`
  )}`;
}

function resolveSafeAvatarUrl(avatarUrl: unknown, username = 'Aspirant'): string {
  const s = String(avatarUrl || '').trim();
  if (!s) return buildDefaultAvatarSvg(username);
  if (s.startsWith('/uploads/')) {
    const rel = s.replace(/^\/+/, '');
    const localPath = path.resolve(process.cwd(), 'data', rel);
    if (!fs.existsSync(localPath)) {
      return buildDefaultAvatarSvg(username);
    }
  }
  return s;
}

function toPublicProfile(row: any) {
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    avatarUrl: resolveSafeAvatarUrl(row.avatar_url, row.username),
    bio: row.bio || '',
    prepCategory: row.prep_category || 'CSE 2027',
    optionalSubject: row.optional_subject || '',
    accountStatus: row.account_status,
    createdAt: row.created_at,
  };
}

async function ensureMyProfile(userId: string) {
  await ensureOfficersSchema();
  const p = getPool();
  const existing = await p.query('SELECT * FROM officers_profiles WHERE user_id = $1 LIMIT 1', [userId]);
  if (existing.rows[0]) {
    const cur = existing.rows[0];
    const safe = resolveSafeAvatarUrl(cur.avatar_url, cur.username);
    if (safe !== cur.avatar_url) {
      let synced = safe;
      try {
        const asp = await p.query("SELECT payload->>'avatarUrl' AS av FROM aspirants WHERE id = $1 LIMIT 1", [userId]);
        const av = String(asp.rows[0]?.av || '').trim();
        if (av && !av.startsWith('/uploads/') && isSafeMediaUrl(av, true)) {
          synced = av;
        }
      } catch {}
      await p.query('UPDATE officers_profiles SET avatar_url = $1, updated_at = NOW() WHERE id = $2', [synced, cur.id]);
      cur.avatar_url = synced;
    }
    return cur;
  }

  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  const id = `offp-${Date.now()}-${suffix}`;
  const username = `Aspirant_${suffix}`;
  let initialAvatar = buildDefaultAvatarSvg(username);
  try {
    const asp = await p.query("SELECT payload->>'avatarUrl' AS av FROM aspirants WHERE id = $1 LIMIT 1", [userId]);
    const av = String(asp.rows[0]?.av || '').trim();
    if (av && !av.startsWith('/uploads/') && isSafeMediaUrl(av, true)) {
      initialAvatar = av;
    }
  } catch {}

  const ins = await p.query(
    `INSERT INTO officers_profiles (id, user_id, username, avatar_url, bio, prep_category)
     VALUES ($1,$2,$3,$4,'UPSC CSE Aspirant on Notutorr Officers Space.','CSE 2027')
     ON CONFLICT (user_id) DO UPDATE SET updated_at = officers_profiles.updated_at
     RETURNING *`,
    [id, userId, username, initialAvatar]
  );
  return ins.rows[0];
}

function checkRestriction(profile: any): string | null {
  if (profile.account_status === 'blocked') {
    return 'Your Officers Space access is permanently blocked due to repeated policy violations.';
  }
  if (profile.account_status === 'under_review') {
    return 'Your Officers Space posting access is temporarily paused while moderators review community reports on your account. You may submit an appeal from Settings.';
  }
  if (profile.account_status === 'restricted_90d' && profile.restricted_until) {
    if (new Date(profile.restricted_until).getTime() > Date.now()) {
      return `Your Officers Space posting access is restricted until ${new Date(profile.restricted_until).toLocaleDateString()}.`;
    }
  }
  return null;
}

async function createNotification(
  recipientId: string,
  actorId: string,
  type: string,
  targetId: string,
  message: string
) {
  if (recipientId === actorId) return;
  await getPool().query(
    `INSERT INTO officers_notifications (id, recipient_id, actor_id, notification_type, target_id, message)
     VALUES ($1,$2,$3,$4,$5,$6)`,
    [`offn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, recipientId, actorId, type, targetId, message]
  );
}

// ============================================================================
// 1. PROFILE & IDENTITY (ONE ACCOUNT = ONE IDENTITY)
// ============================================================================

officersSpaceRouter.get('/me', async (req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) return res.json({ success: true, data: null });
    const userId = getOptionalStudentId(req);
    const me = await ensureMyProfile(userId);
    const p = getPool();
    const [cats, unread, followers, following, postsCnt, repliesCnt, cases] = await Promise.all([
      p.query('SELECT * FROM officers_categories WHERE is_active = TRUE ORDER BY display_order ASC'),
      p.query('SELECT COUNT(*)::int AS cnt FROM officers_notifications WHERE recipient_id = $1 AND is_read = FALSE', [me.id]),
      p.query('SELECT COUNT(*)::int AS cnt FROM officers_follows WHERE following_id = $1', [me.id]),
      p.query('SELECT COUNT(*)::int AS cnt FROM officers_follows WHERE follower_id = $1', [me.id]),
      p.query("SELECT COUNT(*)::int AS cnt FROM officers_posts WHERE author_id = $1 AND status = 'published'", [me.id]),
      p.query("SELECT COUNT(*)::int AS cnt FROM officers_comments WHERE author_id = $1 AND status = 'published'", [me.id]),
      p.query('SELECT * FROM officers_moderation_cases WHERE reported_user_id = $1 ORDER BY created_at DESC LIMIT 5', [me.id]),
    ]);

    return res.json({
      success: true,
      data: {
        profile: {
          ...toPublicProfile(me),
          restrictedUntil: me.restricted_until,
          violationCount: me.violation_count,
          privacySettings: me.privacy_settings,
          notificationSettings: me.notification_settings,
          contentPreferences: me.content_preferences,
          followersCount: followers.rows[0]?.cnt || 0,
          followingCount: following.rows[0]?.cnt || 0,
          postsCount: postsCnt.rows[0]?.cnt || 0,
          repliesCount: repliesCnt.rows[0]?.cnt || 0,
        },
        categories: cats.rows,
        unreadNotifications: unread.rows[0]?.cnt || 0,
        moderationCases: cases.rows,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load profile.' });
  }
});

officersSpaceRouter.put('/me', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    const me = await ensureMyProfile(userId);
    const b = req.body || {};
    const cleanUsername = b.username ? sanitizeText(b.username).replace(/[^a-zA-Z0-9_]/g, '').slice(0, 24) : me.username;
    if (!cleanUsername || cleanUsername.length < 3) {
      return res.status(400).json({ success: false, message: 'Username must be at least 3 alphanumeric/underscore characters.' });
    }
    if (b.avatarUrl !== undefined && !isSafeMediaUrl(b.avatarUrl, true)) {
      return res.status(400).json({ success: false, message: 'Invalid avatar URL or unsupported image format.' });
    }

    await getPool().query(
      `UPDATE officers_profiles SET
         username = $1,
         avatar_url = COALESCE($2, avatar_url),
         bio = COALESCE($3, bio),
         prep_category = COALESCE($4, prep_category),
         optional_subject = COALESCE($5, optional_subject),
         privacy_settings = COALESCE($6::jsonb, privacy_settings),
         notification_settings = COALESCE($7::jsonb, notification_settings),
         content_preferences = COALESCE($8::jsonb, content_preferences),
         updated_at = NOW()
       WHERE id = $9`,
      [
        cleanUsername,
        b.avatarUrl ?? null,
        b.bio !== undefined ? sanitizeText(b.bio).slice(0, 280) : null,
        b.prepCategory !== undefined ? sanitizeText(b.prepCategory) : null,
        b.optionalSubject !== undefined ? sanitizeText(b.optionalSubject) : null,
        b.privacySettings ? JSON.stringify(b.privacySettings) : null,
        b.notificationSettings ? JSON.stringify(b.notificationSettings) : null,
        b.contentPreferences ? JSON.stringify(b.contentPreferences) : null,
        me.id,
      ]
    );
    return res.json({ success: true });
  } catch (err: any) {
    if (String(err?.message || '').includes('unique')) {
      return res.status(409).json({ success: false, message: 'Username is already taken.' });
    }
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update profile.' });
  }
});

// ============================================================================
// 2. IMAGE-ONLY UPLOAD (NO VIDEO ALLOWED)
// ============================================================================

// SVG intentionally excluded to eliminate stored-XSS script execution vectors; binary magic bytes verified
const ALLOWED_IMAGE_EXTS = new Set(['png', 'jpg', 'jpeg', 'webp', 'gif']);

function verifyRasterImageMagicBytes(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'png';
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.subarray(0, 4).toString('ascii') === 'GIF8') return 'gif';
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') {
    return 'webp';
  }
  return null;
}

officersSpaceRouter.post('/upload-image', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    const me = await ensureMyProfile(userId);
    const blockedMsg = checkRestriction(me);
    if (blockedMsg) return res.status(403).json({ success: false, message: blockedMsg });

    const { fileName, base64Data } = req.body || {};
    if (!fileName || !base64Data) return res.status(400).json({ success: false, message: 'Image required.' });
    const ext = String(fileName).split('.').pop()?.toLowerCase() || '';
    if (!ALLOWED_IMAGE_EXTS.has(ext)) {
      return res.status(400).json({ success: false, message: 'Only PNG, JPG, WEBP, and GIF images are allowed.' });
    }
    const raw = String(base64Data).includes(',') ? String(base64Data).split(',')[1] : String(base64Data);
    const buf = Buffer.from(raw, 'base64');
    if (buf.length === 0 || buf.length > 2 * 1024 * 1024) {
      return res.status(400).json({ success: false, message: 'Image is empty or exceeds the 2MB limit.' });
    }
    const verifiedExt = verifyRasterImageMagicBytes(buf);
    if (!verifiedExt) {
      return res.status(400).json({ success: false, message: 'Uploaded file is not a valid PNG, JPG, WEBP, or GIF image.' });
    }

    // Store as verified raster data URL so images persist across deployments without ephemeral disk 404s
    const mimeSubtype = verifiedExt === 'jpg' ? 'jpeg' : verifiedExt;
    const persistentDataUrl = `data:image/${mimeSubtype};base64,${buf.toString('base64')}`;
    return res.json({ success: true, imageUrl: persistentDataUrl });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Image upload failed.' });
  }
});

// ============================================================================
// 3. FEED, DISCUSSIONS & SEARCH
// ============================================================================

async function enrichPosts(rows: any[], myProfileId: string) {
  if (rows.length === 0) return [];
  const p = getPool();
  const postIds = rows.map((r) => r.id);
  const [imgs, likes, comments, reposts, bookmarks, myLikes, myReposts, myBookmarks, myFollows] = await Promise.all([
    p.query('SELECT * FROM officers_post_images WHERE post_id = ANY($1::text[]) ORDER BY display_order ASC', [postIds]),
    p.query("SELECT target_id, COUNT(*)::int AS cnt FROM officers_likes WHERE target_type='post' AND target_id = ANY($1::text[]) GROUP BY target_id", [postIds]),
    p.query("SELECT post_id, COUNT(*)::int AS cnt FROM officers_comments WHERE status='published' AND post_id = ANY($1::text[]) GROUP BY post_id", [postIds]),
    p.query('SELECT post_id, COUNT(*)::int AS cnt FROM officers_reposts WHERE post_id = ANY($1::text[]) GROUP BY post_id', [postIds]),
    p.query('SELECT post_id FROM officers_bookmarks WHERE user_id = $1 AND post_id = ANY($2::text[])', [myProfileId, postIds]),
    p.query("SELECT target_id FROM officers_likes WHERE user_id = $1 AND target_type='post' AND target_id = ANY($2::text[])", [myProfileId, postIds]),
    p.query('SELECT post_id FROM officers_reposts WHERE user_id = $1 AND post_id = ANY($2::text[])', [myProfileId, postIds]),
    p.query('SELECT post_id FROM officers_bookmarks WHERE user_id = $1 AND post_id = ANY($2::text[])', [myProfileId, postIds]),
    p.query('SELECT following_id FROM officers_follows WHERE follower_id = $1', [myProfileId]),
  ]);

  const likeMap = new Map(likes.rows.map((r) => [r.target_id, r.cnt]));
  const cmtMap = new Map(comments.rows.map((r) => [r.post_id, r.cnt]));
  const repMap = new Map(reposts.rows.map((r) => [r.post_id, r.cnt]));
  const myLikeSet = new Set(myLikes.rows.map((r) => r.target_id));
  const myRepSet = new Set(myReposts.rows.map((r) => r.post_id));
  const myBmSet = new Set([...bookmarks.rows.map((r) => r.post_id), ...myBookmarks.rows.map((r) => r.post_id)]);
  const followSet = new Set(myFollows.rows.map((r) => r.following_id));

  return rows.map((r) => ({
    id: r.id,
    title: r.title || '',
    content: r.content,
    postType: r.post_type,
    categoryId: r.category_id,
    categoryName: r.category_name || 'General Discussion',
    hashtags: r.hashtags || [],
    mentions: r.mentions || [],
    createdAt: r.created_at,
    author: {
      id: r.author_id,
      username: r.author_username,
      avatarUrl: resolveSafeAvatarUrl(r.author_avatar, r.author_username),
      bio: r.author_bio,
      optionalSubject: r.author_optional,
      prepCategory: r.author_prep,
    },
    images: imgs.rows.filter((im) => im.post_id === r.id).map((im) => im.image_url),
    likesCount: likeMap.get(r.id) || 0,
    commentsCount: cmtMap.get(r.id) || 0,
    repostsCount: repMap.get(r.id) || 0,
    isLiked: myLikeSet.has(r.id),
    isReposted: myRepSet.has(r.id),
    isBookmarked: myBmSet.has(r.id),
    isFollowingAuthor: followSet.has(r.author_id),
    isMine: r.author_id === myProfileId,
  }));
}

officersSpaceRouter.get('/feed', async (req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) return res.json({ success: true, data: [] });
    const userId = getOptionalStudentId(req);
    const me = await ensureMyProfile(userId);
    const tab = String(req.query.tab || 'for-you');
    const filter = String(req.query.filter || '');
    const categoryId = String(req.query.categoryId || '');
    const search = String(req.query.search || '').trim();
    const limit = Math.min(50, Number(req.query.limit || 25));
    const offset = Math.max(0, Number(req.query.offset || 0));

    const p = getPool();
    const clauses: string[] = [
      "p.status = 'published'",
      "pr.account_status <> 'blocked'",
      'p.author_id NOT IN (SELECT blocked_id FROM officers_user_blocks WHERE blocker_id = $1)',
      'p.author_id NOT IN (SELECT blocker_id FROM officers_user_blocks WHERE blocked_id = $1)',
      'p.author_id NOT IN (SELECT muted_id FROM officers_user_mutes WHERE muter_id = $1)',
    ];
    const params: any[] = [me.id];

    if (tab === 'following' || filter === 'following') {
      clauses.push('p.author_id IN (SELECT following_id FROM officers_follows WHERE follower_id = $1)');
    }
    if (filter === 'mine') {
      clauses.push('p.author_id = $1');
    }
    if (filter === 'bookmarked') {
      clauses.push('p.id IN (SELECT post_id FROM officers_bookmarks WHERE user_id = $1)');
    }
    if (categoryId) {
      params.push(categoryId);
      clauses.push(`p.category_id = $${params.length}`);
    }
    if (search) {
      params.push(`%${search}%`);
      clauses.push(
        `(p.title ILIKE $${params.length} OR p.content ILIKE $${params.length} OR pr.username ILIKE $${params.length} OR p.hashtags::text ILIKE $${params.length})`
      );
    }

    const orderSql =
      filter === 'trending'
        ? '(SELECT COUNT(*) FROM officers_likes l WHERE l.target_id = p.id) DESC, p.created_at DESC'
        : filter === 'most-discussed'
        ? '(SELECT COUNT(*) FROM officers_comments c WHERE c.post_id = p.id) DESC, p.created_at DESC'
        : 'p.created_at DESC';

    params.push(limit, offset);
    const rows = await p.query(
      `SELECT p.*, pr.username AS author_username, pr.avatar_url AS author_avatar,
              pr.bio AS author_bio, pr.optional_subject AS author_optional, pr.prep_category AS author_prep,
              c.name AS category_name
       FROM officers_posts p
       INNER JOIN officers_profiles pr ON pr.id = p.author_id
       LEFT JOIN officers_categories c ON c.id = p.category_id
       WHERE ${clauses.join(' AND ')}
       ORDER BY ${orderSql}
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    const enriched = await enrichPosts(rows.rows, me.id);
    return res.json({ success: true, data: enriched });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load feed.' });
  }
});

officersSpaceRouter.post('/posts', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    const me = await ensureMyProfile(userId);
    const blockedMsg = checkRestriction(me);
    if (blockedMsg) return res.status(403).json({ success: false, message: blockedMsg });

    const { title, content, categoryId, postType, images, hashtags, mentions } = req.body || {};
    const cleanContent = sanitizeText(content);
    if (!cleanContent) return res.status(400).json({ success: false, message: 'Post content is required.' });

    const extractedTags = Array.from(new Set([...(Array.isArray(hashtags) ? hashtags : []), ...(cleanContent.match(/#[a-zA-Z0-9_]+/g) || [])]));
    const extractedMentions = Array.from(new Set([...(Array.isArray(mentions) ? mentions : []), ...(cleanContent.match(/@[a-zA-Z0-9_]+/g) || [])]));

    const p = getPool();
    const id = `offpost-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    await p.query(
      `INSERT INTO officers_posts (id, author_id, title, content, category_id, post_type, hashtags, mentions)
       VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb)`,
      [
        id,
        me.id,
        sanitizeText(title).slice(0, 180),
        cleanContent,
        categoryId || 'cat-general',
        postType || (title ? 'discussion' : 'post'),
        JSON.stringify(extractedTags),
        JSON.stringify(extractedMentions),
      ]
    );

    if (Array.isArray(images)) {
      const safeImgs = images.map((im) => String(im || '').trim()).filter((im) => isSafeMediaUrl(im, false));
      for (let i = 0; i < Math.min(6, safeImgs.length); i++) {
        await p.query(
          'INSERT INTO officers_post_images (id, post_id, image_url, display_order) VALUES ($1,$2,$3,$4)',
          [`offimg-${id}-${i}`, id, safeImgs[i], i]
        );
      }
    }

    // Notify mentioned users
    for (const m of extractedMentions) {
      const uname = String(m).replace(/^@/, '');
      const uRes = await p.query('SELECT id FROM officers_profiles WHERE LOWER(username) = LOWER($1) LIMIT 1', [uname]);
      if (uRes.rows[0]) {
        await createNotification(uRes.rows[0].id, me.id, 'mention', id, `@${me.username} mentioned you in a discussion.`);
      }
    }

    return res.json({ success: true, id });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to publish post.' });
  }
});

officersSpaceRouter.delete('/posts/:id', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    const me = await ensureMyProfile(userId);
    await getPool().query('DELETE FROM officers_posts WHERE id = $1 AND author_id = $2', [String(req.params.id), me.id]);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete post.' });
  }
});

// ============================================================================
// 4. INDIVIDUAL DISCUSSION & THREADED REPLIES
// ============================================================================

officersSpaceRouter.get('/posts/:id', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    const me = await ensureMyProfile(userId);
    const postId = String(req.params.id);
    const sort = String(req.query.sort || 'latest');
    const p = getPool();

    const postRes = await p.query(
      `SELECT p.*, pr.username AS author_username, pr.avatar_url AS author_avatar,
              pr.bio AS author_bio, pr.optional_subject AS author_optional, pr.prep_category AS author_prep,
              c.name AS category_name
       FROM officers_posts p
       INNER JOIN officers_profiles pr ON pr.id = p.author_id
       LEFT JOIN officers_categories c ON c.id = p.category_id
       WHERE p.id = $1 AND p.status = 'published' LIMIT 1`,
      [postId]
    );
    if (!postRes.rows[0]) return res.status(404).json({ success: false, message: 'Discussion not found.' });
    const [post] = await enrichPosts([postRes.rows[0]], me.id);

    const cmtRes = await p.query(
      `SELECT c.*, pr.username AS author_username, pr.avatar_url AS author_avatar, pr.optional_subject AS author_optional
       FROM officers_comments c
       INNER JOIN officers_profiles pr ON pr.id = c.author_id
       WHERE c.post_id = $1 AND c.status = 'published'
       ORDER BY c.created_at ${sort === 'latest' ? 'DESC' : 'ASC'}`,
      [postId]
    );

    const cmtIds = cmtRes.rows.map((c) => c.id);
    const [cmtImgs, cmtLikes, myCmtLikes] = cmtIds.length
      ? await Promise.all([
          p.query('SELECT * FROM officers_comment_images WHERE comment_id = ANY($1::text[])', [cmtIds]),
          p.query("SELECT target_id, COUNT(*)::int AS cnt FROM officers_likes WHERE target_type='comment' AND target_id = ANY($1::text[]) GROUP BY target_id", [cmtIds]),
          p.query("SELECT target_id FROM officers_likes WHERE user_id = $1 AND target_type='comment' AND target_id = ANY($2::text[])", [me.id, cmtIds]),
        ])
      : [{ rows: [] }, { rows: [] }, { rows: [] }];

    const cLikeMap = new Map(cmtLikes.rows.map((r) => [r.target_id, r.cnt]));
    const myCLikeSet = new Set(myCmtLikes.rows.map((r) => r.target_id));

    let comments = cmtRes.rows.map((c) => ({
      id: c.id,
      postId: c.post_id,
      parentCommentId: c.parent_comment_id,
      content: c.content,
      createdAt: c.created_at,
      author: {
        id: c.author_id,
        username: c.author_username,
        avatarUrl: resolveSafeAvatarUrl(c.author_avatar, c.author_username),
        optionalSubject: c.author_optional,
      },
      images: cmtImgs.rows.filter((im) => im.comment_id === c.id).map((im) => im.image_url),
      likesCount: cLikeMap.get(c.id) || 0,
      isLiked: myCLikeSet.has(c.id),
    }));

    if (sort === 'most-liked') {
      comments = comments.sort((a, b) => b.likesCount - a.likesCount);
    }

    return res.json({ success: true, data: { post, comments } });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load discussion.' });
  }
});

officersSpaceRouter.post('/posts/:id/comments', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    const me = await ensureMyProfile(userId);
    const blockedMsg = checkRestriction(me);
    if (blockedMsg) return res.status(403).json({ success: false, message: blockedMsg });

    const postId = String(req.params.id);
    const { content, parentCommentId, images } = req.body || {};
    const clean = sanitizeText(content);
    if (!clean) return res.status(400).json({ success: false, message: 'Reply content required.' });

    const p = getPool();
    const id = `offcmt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    await p.query(
      `INSERT INTO officers_comments (id, post_id, author_id, parent_comment_id, content)
       VALUES ($1,$2,$3,$4,$5)`,
      [id, postId, me.id, parentCommentId || null, clean]
    );

    if (Array.isArray(images)) {
      const safeImgs = images.map((im) => String(im || '').trim()).filter((im) => isSafeMediaUrl(im, false));
      for (let i = 0; i < Math.min(3, safeImgs.length); i++) {
        await p.query(
          'INSERT INTO officers_comment_images (id, comment_id, image_url) VALUES ($1,$2,$3)',
          [`offcimg-${id}-${i}`, id, safeImgs[i]]
        );
      }
    }

    const postRow = await p.query('SELECT author_id FROM officers_posts WHERE id = $1 LIMIT 1', [postId]);
    if (postRow.rows[0]) {
      await createNotification(postRow.rows[0].author_id, me.id, 'reply', postId, `@${me.username} replied to your discussion.`);
    }

    return res.json({ success: true, id });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to post reply.' });
  }
});

// ============================================================================
// 5. DRAFTS, LIKES, REPOSTS, BOOKMARKS, FOLLOWS, BLOCKS, MUTES
// ============================================================================

officersSpaceRouter.get('/drafts', async (req: Request, res: Response) => {
  try {
    const me = await ensureMyProfile(getOptionalStudentId(req));
    const rows = await getPool().query('SELECT * FROM officers_drafts WHERE author_id = $1 ORDER BY updated_at DESC', [me.id]);
    return res.json({ success: true, data: rows.rows });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load drafts.' });
  }
});

officersSpaceRouter.post('/drafts', async (req: Request, res: Response) => {
  try {
    const me = await ensureMyProfile(getOptionalStudentId(req));
    const b = req.body || {};
    const id = String(b.id || `offdr-${Date.now()}`);
    await getPool().query(
      `INSERT INTO officers_drafts (id, author_id, title, content, category_id, hashtags, images, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb,NOW())
       ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title, content=EXCLUDED.content, category_id=EXCLUDED.category_id, hashtags=EXCLUDED.hashtags, images=EXCLUDED.images, updated_at=NOW()`,
      [id, me.id, sanitizeText(b.title), sanitizeText(b.content), b.categoryId || '', JSON.stringify(b.hashtags || []), JSON.stringify(b.images || [])]
    );
    return res.json({ success: true, id });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save draft.' });
  }
});

officersSpaceRouter.delete('/drafts/:id', async (req: Request, res: Response) => {
  try {
    const me = await ensureMyProfile(getOptionalStudentId(req));
    await getPool().query('DELETE FROM officers_drafts WHERE id = $1 AND author_id = $2', [String(req.params.id), me.id]);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete draft.' });
  }
});

officersSpaceRouter.post('/likes/toggle', async (req: Request, res: Response) => {
  try {
    const me = await ensureMyProfile(getOptionalStudentId(req));
    const blockedMsg = checkRestriction(me);
    if (blockedMsg) return res.status(403).json({ success: false, message: blockedMsg });

    const { targetType, targetId } = req.body || {};
    const p = getPool();
    const existing = await p.query(
      'SELECT id FROM officers_likes WHERE user_id = $1 AND target_type = $2 AND target_id = $3 LIMIT 1',
      [me.id, targetType, targetId]
    );
    if (existing.rows[0]) {
      await p.query('DELETE FROM officers_likes WHERE id = $1', [existing.rows[0].id]);
      return res.json({ success: true, liked: false });
    }
    await p.query(
      'INSERT INTO officers_likes (id, user_id, target_type, target_id) VALUES ($1,$2,$3,$4)',
      [`offlk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, me.id, targetType, targetId]
    );
    if (targetType === 'post') {
      const postRow = await p.query('SELECT author_id FROM officers_posts WHERE id = $1 LIMIT 1', [targetId]);
      if (postRow.rows[0]) await createNotification(postRow.rows[0].author_id, me.id, 'like', targetId, `@${me.username} liked your discussion.`);
    }
    return res.json({ success: true, liked: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Like failed.' });
  }
});

officersSpaceRouter.post('/reposts/toggle', async (req: Request, res: Response) => {
  try {
    const me = await ensureMyProfile(getOptionalStudentId(req));
    const blockedMsg = checkRestriction(me);
    if (blockedMsg) return res.status(403).json({ success: false, message: blockedMsg });

    const { postId } = req.body || {};
    const p = getPool();
    const ex = await p.query('SELECT id FROM officers_reposts WHERE user_id = $1 AND post_id = $2 LIMIT 1', [me.id, postId]);
    if (ex.rows[0]) {
      await p.query('DELETE FROM officers_reposts WHERE id = $1', [ex.rows[0].id]);
      return res.json({ success: true, reposted: false });
    }
    await p.query('INSERT INTO officers_reposts (id, user_id, post_id) VALUES ($1,$2,$3)', [`offrp-${Date.now()}`, me.id, postId]);
    const postRow = await p.query('SELECT author_id FROM officers_posts WHERE id = $1 LIMIT 1', [postId]);
    if (postRow.rows[0]) await createNotification(postRow.rows[0].author_id, me.id, 'repost', postId, `@${me.username} reposted your discussion.`);
    return res.json({ success: true, reposted: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Repost failed.' });
  }
});

officersSpaceRouter.post('/bookmarks/toggle', async (req: Request, res: Response) => {
  try {
    const me = await ensureMyProfile(getOptionalStudentId(req));
    const { postId } = req.body || {};
    const p = getPool();
    const ex = await p.query('SELECT id FROM officers_bookmarks WHERE user_id = $1 AND post_id = $2 LIMIT 1', [me.id, postId]);
    if (ex.rows[0]) {
      await p.query('DELETE FROM officers_bookmarks WHERE id = $1', [ex.rows[0].id]);
      return res.json({ success: true, bookmarked: false });
    }
    await p.query('INSERT INTO officers_bookmarks (id, user_id, post_id) VALUES ($1,$2,$3)', [`offbm-${Date.now()}`, me.id, postId]);
    return res.json({ success: true, bookmarked: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Bookmark failed.' });
  }
});

officersSpaceRouter.post('/follows/toggle', async (req: Request, res: Response) => {
  try {
    const me = await ensureMyProfile(getOptionalStudentId(req));
    const { targetProfileId } = req.body || {};
    if (targetProfileId === me.id) return res.status(400).json({ success: false, message: 'Cannot follow yourself.' });
    const p = getPool();
    const ex = await p.query('SELECT id FROM officers_follows WHERE follower_id = $1 AND following_id = $2 LIMIT 1', [me.id, targetProfileId]);
    if (ex.rows[0]) {
      await p.query('DELETE FROM officers_follows WHERE id = $1', [ex.rows[0].id]);
      return res.json({ success: true, following: false });
    }
    await p.query('INSERT INTO officers_follows (id, follower_id, following_id) VALUES ($1,$2,$3)', [`offfl-${Date.now()}`, me.id, targetProfileId]);
    await createNotification(targetProfileId, me.id, 'follow', me.id, `@${me.username} started following you.`);
    return res.json({ success: true, following: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Follow failed.' });
  }
});

officersSpaceRouter.post('/blocks/toggle', async (req: Request, res: Response) => {
  try {
    const me = await ensureMyProfile(getOptionalStudentId(req));
    const { targetProfileId } = req.body || {};
    const p = getPool();
    const ex = await p.query('SELECT id FROM officers_user_blocks WHERE blocker_id = $1 AND blocked_id = $2 LIMIT 1', [me.id, targetProfileId]);
    if (ex.rows[0]) {
      await p.query('DELETE FROM officers_user_blocks WHERE id = $1', [ex.rows[0].id]);
      return res.json({ success: true, blocked: false });
    }
    await p.query('INSERT INTO officers_user_blocks (id, blocker_id, blocked_id) VALUES ($1,$2,$3)', [`offblk-${Date.now()}`, me.id, targetProfileId]);
    return res.json({ success: true, blocked: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Block failed.' });
  }
});

officersSpaceRouter.post('/mutes/toggle', async (req: Request, res: Response) => {
  try {
    const me = await ensureMyProfile(getOptionalStudentId(req));
    const { targetProfileId } = req.body || {};
    const p = getPool();
    const ex = await p.query('SELECT id FROM officers_user_mutes WHERE muter_id = $1 AND muted_id = $2 LIMIT 1', [me.id, targetProfileId]);
    if (ex.rows[0]) {
      await p.query('DELETE FROM officers_user_mutes WHERE id = $1', [ex.rows[0].id]);
      return res.json({ success: true, muted: false });
    }
    await p.query('INSERT INTO officers_user_mutes (id, muter_id, muted_id) VALUES ($1,$2,$3)', [`offmt-${Date.now()}`, me.id, targetProfileId]);
    return res.json({ success: true, muted: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Mute failed.' });
  }
});

// ============================================================================
// 6. PUBLIC AVATAR PROFILE, DISCOVERY & NOTIFICATIONS
// ============================================================================

officersSpaceRouter.get('/profiles/:profileId', async (req: Request, res: Response) => {
  try {
    const me = await ensureMyProfile(getOptionalStudentId(req));
    const pid = String(req.params.profileId);
    const p = getPool();
    const profRes = await p.query('SELECT * FROM officers_profiles WHERE id = $1 LIMIT 1', [pid]);
    if (!profRes.rows[0]) return res.status(404).json({ success: false, message: 'Profile not found.' });
    const prof = profRes.rows[0];

    const [followers, following, posts, replies, likedPosts, isFollowing, isBlocked, isMuted] = await Promise.all([
      p.query('SELECT COUNT(*)::int AS cnt FROM officers_follows WHERE following_id = $1', [pid]),
      p.query('SELECT COUNT(*)::int AS cnt FROM officers_follows WHERE follower_id = $1', [pid]),
      p.query(
        `SELECT p.*, pr.username AS author_username, pr.avatar_url AS author_avatar, pr.bio AS author_bio, pr.optional_subject AS author_optional, pr.prep_category AS author_prep, c.name AS category_name
         FROM officers_posts p INNER JOIN officers_profiles pr ON pr.id = p.author_id LEFT JOIN officers_categories c ON c.id = p.category_id
         WHERE p.author_id = $1 AND p.status = 'published' ORDER BY p.created_at DESC`,
        [pid]
      ),
      p.query("SELECT * FROM officers_comments WHERE author_id = $1 AND status = 'published' ORDER BY created_at DESC LIMIT 30", [pid]),
      p.query(
        `SELECT p.*, pr.username AS author_username, pr.avatar_url AS author_avatar, pr.bio AS author_bio, pr.optional_subject AS author_optional, pr.prep_category AS author_prep, c.name AS category_name
         FROM officers_likes l INNER JOIN officers_posts p ON p.id = l.target_id INNER JOIN officers_profiles pr ON pr.id = p.author_id LEFT JOIN officers_categories c ON c.id = p.category_id
         WHERE l.user_id = $1 AND l.target_type = 'post' ORDER BY l.created_at DESC LIMIT 30`,
        [pid]
      ),
      p.query('SELECT 1 FROM officers_follows WHERE follower_id = $1 AND following_id = $2 LIMIT 1', [me.id, pid]),
      p.query('SELECT 1 FROM officers_user_blocks WHERE blocker_id = $1 AND blocked_id = $2 LIMIT 1', [me.id, pid]),
      p.query('SELECT 1 FROM officers_user_mutes WHERE muter_id = $1 AND muted_id = $2 LIMIT 1', [me.id, pid]),
    ]);

    return res.json({
      success: true,
      data: {
        profile: {
          ...toPublicProfile(prof),
          followersCount: followers.rows[0]?.cnt || 0,
          followingCount: following.rows[0]?.cnt || 0,
          postsCount: posts.rows.length,
          repliesCount: replies.rows.length,
          isFollowing: isFollowing.rows.length > 0,
          isBlocked: isBlocked.rows.length > 0,
          isMuted: isMuted.rows.length > 0,
          isMe: me.id === pid,
        },
        posts: await enrichPosts(posts.rows, me.id),
        replies: replies.rows,
        likedPosts: await enrichPosts(likedPosts.rows, me.id),
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load profile.' });
  }
});

officersSpaceRouter.get('/discovery', async (req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) return res.json({ success: true, data: { trending: [], hashtags: [], members: [] } });
    const me = await ensureMyProfile(getOptionalStudentId(req));
    const p = getPool();
    const [trending, recentPosts, members, myFollows] = await Promise.all([
      p.query(
        `SELECT p.id, p.title, p.content, pr.username, c.name AS category_name,
                (SELECT COUNT(*)::int FROM officers_likes l WHERE l.target_id = p.id) AS likes_cnt,
                (SELECT COUNT(*)::int FROM officers_comments cm WHERE cm.post_id = p.id) AS cmts_cnt
         FROM officers_posts p INNER JOIN officers_profiles pr ON pr.id = p.author_id LEFT JOIN officers_categories c ON c.id = p.category_id
         WHERE p.status = 'published' ORDER BY likes_cnt DESC, cmts_cnt DESC, p.created_at DESC LIMIT 5`
      ),
      p.query("SELECT hashtags FROM officers_posts WHERE status = 'published' ORDER BY created_at DESC LIMIT 60"),
      p.query(
        `SELECT id, username, avatar_url, optional_subject, prep_category,
                (SELECT COUNT(*)::int FROM officers_posts p WHERE p.author_id = officers_profiles.id) AS posts_cnt
         FROM officers_profiles WHERE id <> $1 AND account_status <> 'blocked' ORDER BY posts_cnt DESC LIMIT 8`,
        [me.id]
      ),
      p.query('SELECT following_id FROM officers_follows WHERE follower_id = $1', [me.id]),
    ]);

    const tagCounts = new Map<string, number>();
    for (const row of recentPosts.rows) {
      for (const t of row.hashtags || []) {
        tagCounts.set(t, (tagCounts.get(t) || 0) + 1);
      }
    }
    const hashtags = Array.from(tagCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag, count]) => ({ tag, count }));

    const followSet = new Set(myFollows.rows.map((r) => r.following_id));

    return res.json({
      success: true,
      data: {
        trending: trending.rows,
        hashtags,
        members: members.rows.map((m) => ({
          id: m.id,
          username: m.username,
          avatarUrl: resolveSafeAvatarUrl(m.avatar_url, m.username),
          optionalSubject: m.optional_subject,
          prepCategory: m.prep_category,
          postsCount: m.posts_cnt,
          isFollowing: followSet.has(m.id),
        })),
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Discovery failed.' });
  }
});

officersSpaceRouter.get('/notifications', async (req: Request, res: Response) => {
  try {
    const me = await ensureMyProfile(getOptionalStudentId(req));
    const rows = await getPool().query(
      'SELECT * FROM officers_notifications WHERE recipient_id = $1 ORDER BY created_at DESC LIMIT 60',
      [me.id]
    );
    return res.json({ success: true, data: rows.rows });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load notifications.' });
  }
});

officersSpaceRouter.put('/notifications/read-all', async (req: Request, res: Response) => {
  try {
    const me = await ensureMyProfile(getOptionalStudentId(req));
    await getPool().query('UPDATE officers_notifications SET is_read = TRUE WHERE recipient_id = $1', [me.id]);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to mark read.' });
  }
});

officersSpaceRouter.delete('/notifications/:id', async (req: Request, res: Response) => {
  try {
    const me = await ensureMyProfile(getOptionalStudentId(req));
    await getPool().query('DELETE FROM officers_notifications WHERE id = $1 AND recipient_id = $2', [String(req.params.id), me.id]);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete notification.' });
  }
});

// ============================================================================
// 7. REPORTING (IMMEDIATE ADMIN QUEUE + 3-REPORT AUTO-REVIEW & AUTO-HIDE) & APPEALS
// ============================================================================

officersSpaceRouter.post('/reports', async (req: Request, res: Response) => {
  try {
    const me = await ensureMyProfile(getOptionalStudentId(req));
    const { reportedUserId, postId, commentId, reportCategory, explanation, evidenceUrl } = req.body || {};
    if (!reportedUserId || !reportCategory) {
      return res.status(400).json({ success: false, message: 'reportedUserId and reportCategory required.' });
    }
    if (reportedUserId === me.id) {
      return res.status(400).json({ success: false, message: 'You cannot report your own account.' });
    }
    if (evidenceUrl && !isSafeMediaUrl(evidenceUrl)) {
      return res.status(400).json({ success: false, message: 'Invalid evidence image URL.' });
    }
    const p = getPool();
    // Duplicate report prevention
    const dup = await p.query(
      `SELECT id FROM officers_reports WHERE reporter_id = $1 AND reported_user_id = $2 AND COALESCE(post_id,'') = COALESCE($3,'') AND COALESCE(comment_id,'') = COALESCE($4,'') LIMIT 1`,
      [me.id, reportedUserId, postId || '', commentId || '']
    );
    if (dup.rows[0]) {
      return res.status(409).json({ success: false, message: 'You have already reported this item.' });
    }

    const repId = `offrep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    await p.query(
      `INSERT INTO officers_reports (id, reporter_id, reported_user_id, post_id, comment_id, report_category, explanation, evidence_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [repId, me.id, reportedUserId, postId || null, commentId || null, sanitizeText(reportCategory), sanitizeText(explanation), evidenceUrl || '']
    );

    // Count unique reporters against this user
    const uniqRes = await p.query(
      "SELECT COUNT(DISTINCT reporter_id)::int AS cnt FROM officers_reports WHERE reported_user_id = $1 AND status = 'pending'",
      [reportedUserId]
    );
    const uniqueCount = uniqRes.rows[0]?.cnt || 1;
    const reachedAutoReview = uniqueCount >= 3;
    const nextCaseStatus = reachedAutoReview ? 'under_review' : 'pending';

    // Always open/update a moderation case so Admin sees every report immediately
    const exCase = await p.query(
      "SELECT id FROM officers_moderation_cases WHERE reported_user_id = $1 AND case_status IN ('pending', 'under_review', 'appealed') LIMIT 1",
      [reportedUserId]
    );
    if (exCase.rows[0]) {
      await p.query(
        "UPDATE officers_moderation_cases SET unique_report_count = $1, case_status = CASE WHEN $2 = 'under_review' THEN 'under_review' ELSE case_status END WHERE id = $3",
        [uniqueCount, nextCaseStatus, exCase.rows[0].id]
      );
    } else {
      await p.query(
        `INSERT INTO officers_moderation_cases (id, reported_user_id, case_status, unique_report_count)
         VALUES ($1,$2,$3,$4)`,
        [`offcase-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, reportedUserId, nextCaseStatus, uniqueCount]
      );
    }

    // At 3+ unique reporters: auto-pause posting (under_review) & auto-hide reported content pending Admin review
    if (reachedAutoReview) {
      await p.query(
        "UPDATE officers_profiles SET account_status = CASE WHEN account_status = 'active' THEN 'under_review' ELSE account_status END, updated_at = NOW() WHERE id = $1",
        [reportedUserId]
      );
      if (postId) {
        await p.query(
          "UPDATE officers_posts SET status = 'hidden_by_reports', updated_at = NOW() WHERE id = $1 AND status = 'published'",
          [postId]
        );
      }
      if (commentId) {
        await p.query(
          "UPDATE officers_comments SET status = 'hidden_by_reports' WHERE id = $1 AND status = 'published'",
          [commentId]
        );
      }
    }

    return res.json({
      success: true,
      id: repId,
      uniqueReportCount: uniqueCount,
      autoReviewed: reachedAutoReview,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Report submission failed.' });
  }
});

officersSpaceRouter.post('/appeals', async (req: Request, res: Response) => {
  try {
    const me = await ensureMyProfile(getOptionalStudentId(req));
    const { caseId, appealText } = req.body || {};
    if (!appealText) return res.status(400).json({ success: false, message: 'Appeal explanation required.' });
    const p = getPool();
    if (caseId) {
      await p.query(
        "UPDATE officers_moderation_cases SET appeal_text = $1, case_status = 'appealed' WHERE id = $2 AND reported_user_id = $3",
        [sanitizeText(appealText), caseId, me.id]
      );
    } else {
      await p.query(
        `INSERT INTO officers_moderation_cases (id, reported_user_id, case_status, appeal_text)
         VALUES ($1,$2,'appealed',$3)`,
        [`offcase-${Date.now()}`, me.id, sanitizeText(appealText)]
      );
    }
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Appeal failed.' });
  }
});

// ============================================================================
// 8. ADMIN MODERATION ENDPOINTS (Protected by requireAdminAuth in server.ts)
// ============================================================================

officersSpaceRouter.get('/admin/overview', async (_req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) return res.json({ success: true, data: null });
    await ensureOfficersSchema();
    const p = getPool();
    const [
      members,
      posts,
      cmtsCount,
      reports,
      cases,
      history,
      categories,
    ] = await Promise.all([
      p.query('SELECT * FROM officers_profiles ORDER BY created_at DESC'),
      p.query(
        `SELECT p.*, pr.username AS author_username, pr.avatar_url AS author_avatar, c.name AS category_name
         FROM officers_posts p INNER JOIN officers_profiles pr ON pr.id = p.author_id LEFT JOIN officers_categories c ON c.id = p.category_id
         ORDER BY p.created_at DESC LIMIT 100`
      ),
      p.query('SELECT COUNT(*)::int AS cnt FROM officers_comments'),
      p.query(
        `SELECT r.*, rp.username AS reported_username, rr.username AS reporter_username
         FROM officers_reports r
         LEFT JOIN officers_profiles rp ON rp.id = r.reported_user_id
         LEFT JOIN officers_profiles rr ON rr.id = r.reporter_id
         ORDER BY r.created_at DESC LIMIT 100`
      ),
      p.query(
        `SELECT mc.*, pr.username, pr.avatar_url, pr.account_status, pr.violation_count, pr.user_id AS internal_user_ref
         FROM officers_moderation_cases mc
         INNER JOIN officers_profiles pr ON pr.id = mc.reported_user_id
         ORDER BY mc.created_at DESC`
      ),
      p.query(
        `SELECT mh.*, pr.username FROM officers_moderation_history mh
         LEFT JOIN officers_profiles pr ON pr.id = mh.user_id
         ORDER BY mh.created_at DESC LIMIT 100`
      ),
      p.query('SELECT * FROM officers_categories ORDER BY display_order ASC'),
    ]);

    const todayStr = new Date().toISOString().slice(0, 10);
    const postsToday = posts.rows.filter((x) => String(x.created_at).slice(0, 10) === todayStr).length;

    return res.json({
      success: true,
      data: {
        stats: {
          totalMembers: members.rows.length,
          activeMembers: members.rows.filter((m) => m.account_status === 'active').length,
          totalDiscussions: posts.rows.length,
          discussionsToday: postsToday,
          totalComments: cmtsCount.rows[0]?.cnt || 0,
          pendingReports: reports.rows.filter((r) => r.status === 'pending').length,
          underReviewAccounts: members.rows.filter((m) => m.account_status === 'under_review').length,
          restrictedAccounts: members.rows.filter((m) => m.account_status === 'restricted_90d').length,
          blockedAccounts: members.rows.filter((m) => m.account_status === 'blocked').length,
        },
        members: members.rows,
        discussions: posts.rows,
        reports: reports.rows,
        cases: cases.rows,
        history: history.rows,
        categories: categories.rows,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Admin overview failed.' });
  }
});

officersSpaceRouter.post('/admin/moderate', async (req: Request, res: Response) => {
  try {
    const { targetProfileId, caseId, action, reason, postId } = req.body || {};
    const moderatorId = (req as any).adminUser || 'admin';
    if (!targetProfileId || !action) {
      return res.status(400).json({ success: false, message: 'targetProfileId and action required.' });
    }
    const p = getPool();

    if (action === 'remove_post' && postId) {
      await p.query("UPDATE officers_posts SET status = 'removed' WHERE id = $1", [postId]);
    } else if (action === 'warning') {
      await p.query(
        "UPDATE officers_profiles SET account_status = 'warned', violation_count = violation_count + 1, updated_at = NOW() WHERE id = $1",
        [targetProfileId]
      );
      await createNotification(targetProfileId, 'system', 'warning', caseId || '', `Official Warning: ${reason || 'Community guideline violation.'}`);
    } else if (action === 'restrict_90d') {
      await p.query(
        "UPDATE officers_profiles SET account_status = 'restricted_90d', restricted_until = NOW() + INTERVAL '90 days', violation_count = violation_count + 1, updated_at = NOW() WHERE id = $1",
        [targetProfileId]
      );
      await createNotification(targetProfileId, 'system', 'moderation', caseId || '', `Your Officers Space access has been restricted for 90 days. Reason: ${reason || 'Second violation.'}`);
    } else if (action === 'permanent_block') {
      await p.query(
        "UPDATE officers_profiles SET account_status = 'blocked', violation_count = violation_count + 1, updated_at = NOW() WHERE id = $1",
        [targetProfileId]
      );
      await createNotification(targetProfileId, 'system', 'moderation', caseId || '', `Your Officers Space access has been permanently blocked. Reason: ${reason || 'Third violation.'}`);
    } else if (action === 'restore') {
      await p.query(
        "UPDATE officers_profiles SET account_status = 'active', restricted_until = NULL, updated_at = NOW() WHERE id = $1",
        [targetProfileId]
      );
      await createNotification(targetProfileId, 'system', 'moderation', caseId || '', 'Your Officers Space access has been restored.');
    }

    if (caseId) {
      await p.query(
        "UPDATE officers_moderation_cases SET case_status = 'resolved', decision = $1, moderator_id = $2, resolved_at = NOW() WHERE id = $3",
        [action, moderatorId, caseId]
      );
    }

    if (action === 'reject_reports' || action === 'close_case') {
      await p.query("UPDATE officers_reports SET status = 'closed' WHERE reported_user_id = $1", [targetProfileId]);
    }

    await p.query(
      `INSERT INTO officers_moderation_history (id, user_id, case_id, action, reason, moderator_id)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [`offmh-${Date.now()}`, targetProfileId, caseId || null, action, reason || '', moderatorId]
    );

    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Moderation action failed.' });
  }
});

officersSpaceRouter.post('/admin/categories', async (req: Request, res: Response) => {
  try {
    const b = req.body || {};
    const id = String(b.id || `cat-${Date.now()}`);
    const slug = String(b.slug || b.name || id).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await getPool().query(
      `INSERT INTO officers_categories (id, name, slug, description, is_active, display_order)
       VALUES ($1,$2,$3,$4,$5,$6)
       ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, description=EXCLUDED.description, is_active=EXCLUDED.is_active, display_order=EXCLUDED.display_order`,
      [id, b.name, slug, b.description || '', b.isActive !== false, Number(b.displayOrder || 0)]
    );
    return res.json({ success: true, id });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Category save failed.' });
  }
});

officersSpaceRouter.delete('/admin/categories/:id', async (req: Request, res: Response) => {
  try {
    await getPool().query('DELETE FROM officers_categories WHERE id = $1', [String(req.params.id)]);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Category delete failed.' });
  }
});
