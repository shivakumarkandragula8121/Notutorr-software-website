import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { requireAdminAuth } from '../middleware/adminAuth';
import { broadcastPlatformConfigUpdate } from './authRouter';
import type { DoodleEvent } from '../../types/doodleEvents';

export const doodleEventsRouter = Router();

const DATA_DIR =
  process.env.NOTUTORR_DATA_DIR ||
  (process.cwd().includes('hbuilds')
    ? path.join(os.tmpdir(), 'notutorr-data')
    : path.resolve(process.cwd(), 'data'));
const DOODLES_LOCAL_FILE = path.join(DATA_DIR, 'doodle_events_local.json');
const DOODLES_UPLOADS_DIR = path.resolve(process.cwd(), 'data', 'uploads', 'doodles');

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const ALLOWED_EXTS = new Set(['.riv', '.webm', '.png', '.webp', '.svg', '.jpg', '.jpeg']);

function genDoodleId(prefix = 'doodle'): string {
  return `${prefix}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
}

export function getIstNowIso(): string {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const parts = fmt.formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value || '00';
  const hh = get('hour') === '24' ? '00' : get('hour');
  return `${get('year')}-${get('month')}-${get('day')}T${hh}:${get('minute')}:${get('second')}+05:30`;
}

function normalizeIstIso(raw: string): string {
  const s = String(raw || '').trim();
  if (!s) return getIstNowIso();
  // Already has timezone offset or Z
  if (/([+-]\d{2}:\d{2}|Z)$/i.test(s)) return s;
  // Bare YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return `${s}T00:00:00+05:30`;
  // Bare YYYY-MM-DDTHH:mm
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s)) return `${s}:00+05:30`;
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(s)) return `${s}+05:30`;
  return s;
}

export function computeDoodleStatus(ev: DoodleEvent, nowMs = Date.now()): DoodleEvent['computedStatus'] {
  if (!ev.isEnabled) return 'disabled';
  const sMs = Date.parse(normalizeIstIso(ev.startAt));
  const eMs = Date.parse(normalizeIstIso(ev.endAt));
  if (Number.isNaN(sMs) || Number.isNaN(eMs)) return 'disabled';
  if (nowMs < sMs) return 'scheduled';
  if (nowMs > eMs) return 'completed';
  return 'active';
}

const DEFAULT_DOODLE_EVENTS: DoodleEvent[] = [
  {
    id: 'doodle-new-year-2027',
    slug: 'new-year-2027',
    eventName: 'New Year 2027 Celebration',
    occasionType: 'new_year',
    greetingText: 'HAPPY NEW YEAR 2027',
    subGreeting: 'May 2027 bring focus, discipline & UPSC success!',
    accentPrimary: '#38BDF8',
    accentSecondary: '#F59E0B',
    glowColor: '#60A5FA',
    startAt: '2027-01-01T00:00:00+05:30',
    endAt: '2027-01-01T23:59:59+05:30',
    timezone: 'Asia/Kolkata',
    isEnabled: true,
    priority: 100,
    celebrationIntervalSeconds: 150,
    actionPreset: 'new_year_party',
    assetMode: 'mascots_3d',
    riveAssetUrl: '',
    riveStateMachine: 'State Machine 1',
    webmAssetUrl: '',
    staticFallbackUrl: '',
    effects: {
      fireworks: true,
      confetti: true,
      sparkles: true,
      partyPopper: true,
      glowingArc: true,
    },
    createdAt: '2026-12-27T00:00:00+05:30',
    updatedAt: '2026-12-27T00:00:00+05:30',
  },
  {
    id: 'doodle-sankranti-2027',
    slug: 'sankranti-2027',
    eventName: 'Makar Sankranti 2027',
    occasionType: 'sankranti',
    greetingText: 'HAPPY SANKRANTI 2027',
    subGreeting: 'Soar high in your preparation!',
    accentPrimary: '#F97316',
    accentSecondary: '#FACC15',
    glowColor: '#FB923C',
    startAt: '2027-01-14T00:00:00+05:30',
    endAt: '2027-01-15T23:59:59+05:30',
    timezone: 'Asia/Kolkata',
    isEnabled: true,
    priority: 85,
    celebrationIntervalSeconds: 160,
    actionPreset: 'festival_lights',
    assetMode: 'mascots_3d',
    effects: { fireworks: false, confetti: true, sparkles: true, partyPopper: false, glowingArc: true },
    createdAt: '2026-12-27T00:00:00+05:30',
    updatedAt: '2026-12-27T00:00:00+05:30',
  },
  {
    id: 'doodle-republic-day-2027',
    slug: 'republic-day-2027',
    eventName: 'Republic Day 2027',
    occasionType: 'republic_day',
    greetingText: 'HAPPY REPUBLIC DAY 2027',
    subGreeting: 'Honouring the Constitution of India',
    accentPrimary: '#F97316',
    accentSecondary: '#22C55E',
    glowColor: '#38BDF8',
    startAt: '2027-01-26T00:00:00+05:30',
    endAt: '2027-01-26T23:59:59+05:30',
    timezone: 'Asia/Kolkata',
    isEnabled: true,
    priority: 95,
    celebrationIntervalSeconds: 150,
    actionPreset: 'tricolor_salute',
    assetMode: 'mascots_3d',
    effects: { fireworks: true, confetti: true, sparkles: true, partyPopper: false, glowingArc: true },
    createdAt: '2026-12-27T00:00:00+05:30',
    updatedAt: '2026-12-27T00:00:00+05:30',
  },
  {
    id: 'doodle-holi-2027',
    slug: 'holi-2027',
    eventName: 'Holi Festival 2027',
    occasionType: 'holi',
    greetingText: 'HAPPY HOLI 2027',
    subGreeting: 'Colours of joy & determination!',
    accentPrimary: '#EC4899',
    accentSecondary: '#22D3EE',
    glowColor: '#A855F7',
    startAt: '2027-03-22T00:00:00+05:30',
    endAt: '2027-03-22T23:59:59+05:30',
    timezone: 'Asia/Kolkata',
    isEnabled: true,
    priority: 85,
    celebrationIntervalSeconds: 150,
    actionPreset: 'holi_colors',
    assetMode: 'mascots_3d',
    effects: { fireworks: false, confetti: true, sparkles: true, partyPopper: true, glowingArc: true },
    createdAt: '2026-12-27T00:00:00+05:30',
    updatedAt: '2026-12-27T00:00:00+05:30',
  },
  {
    id: 'doodle-independence-day-2027',
    slug: 'independence-day-2027',
    eventName: 'Independence Day 2027',
    occasionType: 'independence_day',
    greetingText: 'HAPPY INDEPENDENCE DAY',
    subGreeting: 'Serving the Nation with Integrity',
    accentPrimary: '#F97316',
    accentSecondary: '#16A34A',
    glowColor: '#60A5FA',
    startAt: '2027-08-15T00:00:00+05:30',
    endAt: '2027-08-15T23:59:59+05:30',
    timezone: 'Asia/Kolkata',
    isEnabled: true,
    priority: 95,
    celebrationIntervalSeconds: 150,
    actionPreset: 'tricolor_salute',
    assetMode: 'mascots_3d',
    effects: { fireworks: true, confetti: true, sparkles: true, partyPopper: false, glowingArc: true },
    createdAt: '2026-12-27T00:00:00+05:30',
    updatedAt: '2026-12-27T00:00:00+05:30',
  },
  {
    id: 'doodle-diwali-2027',
    slug: 'diwali-2027',
    eventName: 'Diwali Festival of Lights 2027',
    occasionType: 'diwali',
    greetingText: 'HAPPY DIWALI 2027',
    subGreeting: 'May wisdom illuminate your path!',
    accentPrimary: '#F59E0B',
    accentSecondary: '#F97316',
    glowColor: '#FDE047',
    startAt: '2027-10-29T00:00:00+05:30',
    endAt: '2027-10-29T23:59:59+05:30',
    timezone: 'Asia/Kolkata',
    isEnabled: true,
    priority: 95,
    celebrationIntervalSeconds: 150,
    actionPreset: 'festival_lights',
    assetMode: 'mascots_3d',
    effects: { fireworks: true, confetti: true, sparkles: true, partyPopper: true, glowingArc: true },
    createdAt: '2026-12-27T00:00:00+05:30',
    updatedAt: '2026-12-27T00:00:00+05:30',
  },
];

let localCache: DoodleEvent[] | null = null;
let activeEventCache: { expiresAt: number; event: DoodleEvent | null } | null = null;
let pgSchemaReady = false;
let pgSchemaPromise: Promise<void> | null = null;

function clearActiveCache() {
  activeEventCache = null;
}

function loadLocalEvents(): DoodleEvent[] {
  if (localCache) return localCache;
  try {
    if (fs.existsSync(DOODLES_LOCAL_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DOODLES_LOCAL_FILE, 'utf8'));
      if (Array.isArray(parsed) && parsed.length > 0) {
        localCache = parsed;
        return localCache;
      }
    }
  } catch {
    // fallback
  }
  localCache = JSON.parse(JSON.stringify(DEFAULT_DOODLE_EVENTS));
  saveLocalEvents();
  return localCache!;
}

function saveLocalEvents() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DOODLES_LOCAL_FILE, JSON.stringify(localCache || DEFAULT_DOODLE_EVENTS, null, 2), 'utf8');
  } catch {
    // non-fatal
  }
}

async function ensureDoodleSchema(): Promise<void> {
  if (!isPostgresEnabled() || pgSchemaReady) return;
  if (pgSchemaPromise) return pgSchemaPromise;
  pgSchemaPromise = (async () => {
    const p = getPool();
    await p.query(`
      CREATE TABLE IF NOT EXISTS public.doodle_events (
        id TEXT PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        event_name TEXT NOT NULL,
        occasion_type TEXT NOT NULL DEFAULT 'custom',
        greeting_text TEXT NOT NULL,
        sub_greeting TEXT NOT NULL DEFAULT '',
        accent_primary TEXT NOT NULL DEFAULT '#38BDF8',
        accent_secondary TEXT NOT NULL DEFAULT '#F59E0B',
        glow_color TEXT NOT NULL DEFAULT '#60A5FA',
        start_at TEXT NOT NULL,
        end_at TEXT NOT NULL,
        timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
        is_enabled BOOLEAN NOT NULL DEFAULT true,
        priority INT NOT NULL DEFAULT 50,
        celebration_interval_seconds INT NOT NULL DEFAULT 150,
        action_preset TEXT NOT NULL DEFAULT 'new_year_party',
        asset_mode TEXT NOT NULL DEFAULT 'mascots_3d',
        rive_asset_url TEXT NOT NULL DEFAULT '',
        rive_state_machine TEXT NOT NULL DEFAULT 'State Machine 1',
        webm_asset_url TEXT NOT NULL DEFAULT '',
        static_fallback_url TEXT NOT NULL DEFAULT '',
        effects_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS idx_doodle_events_enabled_priority ON public.doodle_events(is_enabled, priority DESC);
    `);

    await p.query(`ALTER TABLE public.doodle_events ENABLE ROW LEVEL SECURITY`).catch(() => {});
    await p.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='doodle_events' AND policyname='service_all_doodle_events') THEN
          CREATE POLICY service_all_doodle_events ON public.doodle_events FOR ALL USING (true) WITH CHECK (true);
        END IF;
      END $$;
    `).catch(() => {});

    for (const ev of DEFAULT_DOODLE_EVENTS) {
      await p.query(
        `INSERT INTO public.doodle_events (
           id, slug, event_name, occasion_type, greeting_text, sub_greeting,
           accent_primary, accent_secondary, glow_color, start_at, end_at, timezone,
           is_enabled, priority, celebration_interval_seconds, action_preset, asset_mode,
           rive_asset_url, rive_state_machine, webm_asset_url, static_fallback_url, effects_json
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22::jsonb)
         ON CONFLICT (id) DO NOTHING`,
        [
          ev.id,
          ev.slug,
          ev.eventName,
          ev.occasionType,
          ev.greetingText,
          ev.subGreeting || '',
          ev.accentPrimary,
          ev.accentSecondary,
          ev.glowColor,
          ev.startAt,
          ev.endAt,
          ev.timezone,
          ev.isEnabled,
          ev.priority,
          ev.celebrationIntervalSeconds,
          ev.actionPreset,
          ev.assetMode,
          ev.riveAssetUrl || '',
          ev.riveStateMachine || 'State Machine 1',
          ev.webmAssetUrl || '',
          ev.staticFallbackUrl || '',
          JSON.stringify(ev.effects),
        ]
      );
    }

    pgSchemaReady = true;
  })().catch((err) => {
    pgSchemaPromise = null;
    console.error('[DoodleEvents] Schema init error:', err?.message || err);
  });
  return pgSchemaPromise;
}

function mapPgRow(r: any): DoodleEvent {
  return {
    id: r.id,
    slug: r.slug,
    eventName: r.event_name,
    occasionType: r.occasion_type || 'custom',
    greetingText: r.greeting_text || '',
    subGreeting: r.sub_greeting || '',
    accentPrimary: r.accent_primary || '#38BDF8',
    accentSecondary: r.accent_secondary || '#F59E0B',
    glowColor: r.glow_color || '#60A5FA',
    startAt: r.start_at,
    endAt: r.end_at,
    timezone: r.timezone || 'Asia/Kolkata',
    isEnabled: Boolean(r.is_enabled),
    priority: Number(r.priority || 50),
    celebrationIntervalSeconds: Number(r.celebration_interval_seconds || 150),
    actionPreset: r.action_preset || 'new_year_party',
    assetMode: r.asset_mode || 'mascots_3d',
    riveAssetUrl: r.rive_asset_url || '',
    riveStateMachine: r.rive_state_machine || 'State Machine 1',
    webmAssetUrl: r.webm_asset_url || '',
    staticFallbackUrl: r.static_fallback_url || '',
    effects: {
      fireworks: true,
      confetti: true,
      sparkles: true,
      partyPopper: true,
      glowingArc: true,
      ...(r.effects_json || {}),
    },
    createdAt: new Date(r.created_at).toISOString(),
    updatedAt: new Date(r.updated_at).toISOString(),
  };
}

async function listAllDoodleEvents(): Promise<DoodleEvent[]> {
  const nowMs = Date.now();
  if (!isPostgresEnabled()) {
    return loadLocalEvents()
      .map((ev) => ({ ...ev, computedStatus: computeDoodleStatus(ev, nowMs) }))
      .sort((a, b) => b.priority - a.priority || a.startAt.localeCompare(b.startAt));
  }
  await ensureDoodleSchema();
  const res = await getPool().query(`SELECT * FROM public.doodle_events ORDER BY priority DESC, start_at ASC`);
  return res.rows.map((r) => {
    const ev = mapPgRow(r);
    return { ...ev, computedStatus: computeDoodleStatus(ev, nowMs) };
  });
}

// GET /api/doodle-events/active — Lightweight cached public endpoint for Dashboard
doodleEventsRouter.get('/active', async (_req: Request, res: Response) => {
  try {
    const nowMs = Date.now();
    if (activeEventCache && activeEventCache.expiresAt > nowMs) {
      res.setHeader('Cache-Control', 'public, max-age=30');
      return res.json({ success: true, data: activeEventCache.event, istNow: getIstNowIso() });
    }
    const all = await listAllDoodleEvents();
    const active = all
      .filter((ev) => ev.computedStatus === 'active')
      .sort((a, b) => b.priority - a.priority)[0] || null;

    activeEventCache = { expiresAt: nowMs + 30_000, event: active };
    res.setHeader('Cache-Control', 'public, max-age=30');
    return res.json({ success: true, data: active, istNow: getIstNowIso() });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to resolve active doodle event' });
  }
});

// Admin-protected routes
doodleEventsRouter.get('/admin/list', requireAdminAuth, async (_req: Request, res: Response) => {
  try {
    const events = await listAllDoodleEvents();
    return res.json({ success: true, data: events, istNow: getIstNowIso() });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to list doodle events' });
  }
});

doodleEventsRouter.post('/admin', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const body = req.body || {};
    const eventName = String(body.eventName || '').trim();
    const greetingText = String(body.greetingText || '').trim();
    if (!eventName || !greetingText) {
      return res.status(400).json({ success: false, message: 'Event name and greeting text are required.' });
    }
    const id = body.id ? String(body.id) : genDoodleId('doodle');
    const slug =
      String(body.slug || '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-') ||
      `${eventName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}-${crypto.randomBytes(2).toString('hex')}`;

    const nowIso = new Date().toISOString();
    const ev: DoodleEvent = {
      id,
      slug,
      eventName,
      occasionType: body.occasionType || 'custom',
      greetingText,
      subGreeting: String(body.subGreeting || '').slice(0, 160),
      accentPrimary: String(body.accentPrimary || '#38BDF8'),
      accentSecondary: String(body.accentSecondary || '#F59E0B'),
      glowColor: String(body.glowColor || '#60A5FA'),
      startAt: normalizeIstIso(body.startAt),
      endAt: normalizeIstIso(body.endAt),
      timezone: 'Asia/Kolkata',
      isEnabled: body.isEnabled !== false,
      priority: Math.max(1, Math.min(999, Number(body.priority || 50))),
      celebrationIntervalSeconds: Math.max(20, Math.min(1800, Number(body.celebrationIntervalSeconds || 150))),
      actionPreset: body.actionPreset || 'new_year_party',
      assetMode: ['mascots_3d', 'rive', 'webm', 'static'].includes(body.assetMode) ? body.assetMode : 'mascots_3d',
      riveAssetUrl: String(body.riveAssetUrl || '').trim(),
      riveStateMachine: String(body.riveStateMachine || 'State Machine 1').trim(),
      webmAssetUrl: String(body.webmAssetUrl || '').trim(),
      staticFallbackUrl: String(body.staticFallbackUrl || '').trim(),
      effects: {
        fireworks: body.effects?.fireworks !== false,
        confetti: body.effects?.confetti !== false,
        sparkles: body.effects?.sparkles !== false,
        partyPopper: body.effects?.partyPopper !== false,
        glowingArc: body.effects?.glowingArc !== false,
      },
      createdAt: body.createdAt || nowIso,
      updatedAt: nowIso,
    };

    if (!isPostgresEnabled()) {
      const list = loadLocalEvents();
      const idx = list.findIndex((item) => item.id === id);
      if (idx >= 0) list[idx] = ev;
      else list.unshift(ev);
      saveLocalEvents();
    } else {
      await ensureDoodleSchema();
      await getPool().query(
        `INSERT INTO public.doodle_events (
           id, slug, event_name, occasion_type, greeting_text, sub_greeting,
           accent_primary, accent_secondary, glow_color, start_at, end_at, timezone,
           is_enabled, priority, celebration_interval_seconds, action_preset, asset_mode,
           rive_asset_url, rive_state_machine, webm_asset_url, static_fallback_url, effects_json, updated_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22::jsonb,now())
         ON CONFLICT (id) DO UPDATE SET
           event_name = EXCLUDED.event_name,
           occasion_type = EXCLUDED.occasion_type,
           greeting_text = EXCLUDED.greeting_text,
           sub_greeting = EXCLUDED.sub_greeting,
           accent_primary = EXCLUDED.accent_primary,
           accent_secondary = EXCLUDED.accent_secondary,
           glow_color = EXCLUDED.glow_color,
           start_at = EXCLUDED.start_at,
           end_at = EXCLUDED.end_at,
           is_enabled = EXCLUDED.is_enabled,
           priority = EXCLUDED.priority,
           celebration_interval_seconds = EXCLUDED.celebration_interval_seconds,
           action_preset = EXCLUDED.action_preset,
           asset_mode = EXCLUDED.asset_mode,
           rive_asset_url = EXCLUDED.rive_asset_url,
           rive_state_machine = EXCLUDED.rive_state_machine,
           webm_asset_url = EXCLUDED.webm_asset_url,
           static_fallback_url = EXCLUDED.static_fallback_url,
           effects_json = EXCLUDED.effects_json,
           updated_at = now()`,
        [
          ev.id,
          ev.slug,
          ev.eventName,
          ev.occasionType,
          ev.greetingText,
          ev.subGreeting || '',
          ev.accentPrimary,
          ev.accentSecondary,
          ev.glowColor,
          ev.startAt,
          ev.endAt,
          ev.timezone,
          ev.isEnabled,
          ev.priority,
          ev.celebrationIntervalSeconds,
          ev.actionPreset,
          ev.assetMode,
          ev.riveAssetUrl || '',
          ev.riveStateMachine || 'State Machine 1',
          ev.webmAssetUrl || '',
          ev.staticFallbackUrl || '',
          JSON.stringify(ev.effects),
        ]
      );
    }

    clearActiveCache();
    broadcastPlatformConfigUpdate('doodle-events');
    return res.json({ success: true, data: { ...ev, computedStatus: computeDoodleStatus(ev) } });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to save doodle event' });
  }
});

doodleEventsRouter.post('/admin/:id/toggle', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const enabled = Boolean(req.body?.isEnabled);
    if (!isPostgresEnabled()) {
      const list = loadLocalEvents();
      const target = list.find((e) => e.id === req.params.id);
      if (!target) return res.status(404).json({ success: false, message: 'Event not found' });
      target.isEnabled = enabled;
      target.updatedAt = new Date().toISOString();
      saveLocalEvents();
    } else {
      await ensureDoodleSchema();
      await getPool().query(`UPDATE public.doodle_events SET is_enabled = $2, updated_at = now() WHERE id = $1`, [
        req.params.id,
        enabled,
      ]);
    }
    clearActiveCache();
    broadcastPlatformConfigUpdate('doodle-events');
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to toggle event' });
  }
});

doodleEventsRouter.delete('/admin/:id', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) {
      const list = loadLocalEvents();
      localCache = list.filter((e) => e.id !== req.params.id);
      saveLocalEvents();
    } else {
      await ensureDoodleSchema();
      await getPool().query(`DELETE FROM public.doodle_events WHERE id = $1`, [req.params.id]);
    }
    clearActiveCache();
    broadcastPlatformConfigUpdate('doodle-events');
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to delete event' });
  }
});

// POST /api/doodle-events/admin/upload — Upload .riv, .webm, .png, .webp, .svg
doodleEventsRouter.post('/admin/upload', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const fileName = String(req.body?.fileName || '').trim();
    const base64Data = String(req.body?.base64Data || '').trim();
    if (!fileName || !base64Data) {
      return res.status(400).json({ success: false, message: 'Missing fileName or base64Data' });
    }
    const ext = path.extname(fileName).toLowerCase();
    if (!ALLOWED_EXTS.has(ext)) {
      return res.status(400).json({
        success: false,
        message: 'Unsupported file format. Allowed: .riv, .webm, .png, .webp, .svg, .jpg',
      });
    }
    const cleaned = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
    const buffer = Buffer.from(cleaned, 'base64');
    if (buffer.length > MAX_UPLOAD_BYTES) {
      return res.status(413).json({ success: false, message: 'File exceeds 25MB limit.' });
    }
    fs.mkdirSync(DOODLES_UPLOADS_DIR, { recursive: true });
    const safeName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
    fs.writeFileSync(path.join(DOODLES_UPLOADS_DIR, safeName), buffer);
    return res.json({ success: true, url: `/uploads/doodles/${safeName}`, fileName: safeName, bytes: buffer.length });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Upload failed' });
  }
});
