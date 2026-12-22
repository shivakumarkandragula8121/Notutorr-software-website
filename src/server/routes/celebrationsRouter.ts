import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { requireAdminAuth } from '../middleware/adminAuth';
import { broadcastPlatformConfigUpdate } from './authRouter';
import type {
  CelebrationAnimationPresetItem,
  CelebrationAssetFormat,
  CelebrationEvent,
  SegmentedObjectSuggestion,
} from '../../types/celebrations';

export const celebrationsRouter = Router();

const DATA_DIR =
  process.env.NOTUTORR_DATA_DIR ||
  (process.cwd().includes('hbuilds')
    ? path.join(os.tmpdir(), 'notutorr-data')
    : path.resolve(process.cwd(), 'data'));
const CELEBRATIONS_LOCAL_FILE = path.join(DATA_DIR, 'celebrations_local.json');
const CELEBRATIONS_UPLOADS_DIR = path.resolve(process.cwd(), 'data', 'uploads', 'celebrations');

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const ALLOWED_FORMATS: Record<string, CelebrationAssetFormat> = {
  '.png': 'png',
  '.svg': 'svg',
  '.webp': 'webp',
  '.gif': 'gif',
  '.mp4': 'mp4',
  '.webm': 'webm',
  '.jpg': 'jpg',
  '.jpeg': 'jpg',
  '.mp3': 'audio',
  '.wav': 'audio',
  '.ogg': 'audio',
};

const SEEDED_PRESETS: CelebrationAnimationPresetItem[] = [
  {
    id: 'preset-enter-left',
    presetName: 'Enter from left',
    presetType: 'enter_left',
    description: 'Enters smoothly from the left edge',
    configuration: { duration: 1.8, delay: 0.2, direction: 'ltr', loopCount: 1 },
    isActive: true,
  },
  {
    id: 'preset-enter-right',
    presetName: 'Enter from right',
    presetType: 'enter_right',
    description: 'Enters smoothly from the right edge',
    configuration: { duration: 1.8, delay: 0.2, direction: 'rtl', loopCount: 1 },
    isActive: true,
  },
  {
    id: 'preset-fly-across',
    presetName: 'Fly across',
    presetType: 'fly_across',
    description: 'Travels across the banner with gentle arc motion',
    configuration: { duration: 14, delay: 0, direction: 'ltr', startX: -35, endX: 135, amplitude: 7, loopCount: 'infinite' },
    isActive: true,
  },
  {
    id: 'preset-float',
    presetName: 'Float',
    presetType: 'float',
    description: 'Gentle vertical floating motion',
    configuration: { duration: 5.5, delay: 0, amplitude: 10, loopCount: 'infinite' },
    isActive: true,
  },
  {
    id: 'preset-bounce',
    presetName: 'Bounce',
    presetType: 'bounce',
    description: 'Playful natural vertical bounce',
    configuration: { duration: 2.2, delay: 0, amplitude: 12, loopCount: 'infinite' },
    isActive: true,
  },
  {
    id: 'preset-rotate',
    presetName: 'Rotate',
    presetType: 'rotate',
    description: 'Smooth continuous rotation',
    configuration: { duration: 18, delay: 0, rotationDeg: 360, loopCount: 'infinite' },
    isActive: true,
  },
  {
    id: 'preset-parallax',
    presetName: 'Parallax',
    presetType: 'parallax',
    description: 'Depth-based gentle horizon pan',
    configuration: { duration: 12, delay: 0, parallaxDepth: 0.65, amplitude: 12, loopCount: 'infinite' },
    isActive: true,
  },
  {
    id: 'preset-fade-in-out',
    presetName: 'Fade in/out',
    presetType: 'fade_in_out',
    description: 'Smooth ambient opacity breathing',
    configuration: { duration: 4.2, delay: 0, loopCount: 'infinite' },
    isActive: true,
  },
  {
    id: 'preset-sparkle',
    presetName: 'Sparkle',
    presetType: 'sparkle',
    description: 'Twinkling festive star highlights',
    configuration: { duration: 3.4, delay: 0, particleCount: 28, loopCount: 'infinite' },
    isActive: true,
  },
  {
    id: 'preset-falling-snow',
    presetName: 'Falling snow',
    presetType: 'falling_snow',
    description: 'Continuous drifting winter snow particles',
    configuration: { duration: 10, delay: 0, speed: 1, particleCount: 68, loopCount: 'infinite' },
    isActive: true,
  },
  {
    id: 'preset-falling-confetti',
    presetName: 'Falling confetti',
    presetType: 'falling_confetti',
    description: 'Festive fluttering celebration particles',
    configuration: { duration: 8, delay: 0, speed: 1, particleCount: 55, loopCount: 'infinite' },
    isActive: true,
  },
  {
    id: 'preset-pulse',
    presetName: 'Pulse',
    presetType: 'pulse',
    description: 'Gentle rhythmic scaling glow',
    configuration: { duration: 3.2, delay: 0, scaleFactor: 1.07, loopCount: 'infinite' },
    isActive: true,
  },
  {
    id: 'preset-hover',
    presetName: 'Hover',
    presetType: 'hover',
    description: 'Interactive floating motion on hover',
    configuration: { duration: 4.5, delay: 0, amplitude: 8, trigger: 'on_hover', loopCount: 'infinite' },
    isActive: true,
  },
  {
    id: 'preset-loop',
    presetName: 'Loop',
    presetType: 'loop',
    description: 'Seamless repeated linear travel',
    configuration: { duration: 16, delay: 0, direction: 'ltr', startX: -35, endX: 135, loopCount: 'infinite' },
    isActive: true,
  },
];

function createDefaultChristmasEvent(): CelebrationEvent {
  const now = new Date();
  const yr = now.getUTCFullYear();
  const nowIso = now.toISOString();
  const id = 'celebration-notutorr-christmas';

  return {
    id,
    eventName: 'Notutorr Christmas Celebration',
    description:
      'Stationary moonlit snowy valley with Notutorr Santa & Reindeer sleigh gliding across the sky amid continuous snowfall and twinkling stars.',
    category: 'christmas',
    eventDate: `${yr}-12-25`,
    startAt: `${yr}-12-19T00:00:00+05:30`,
    endAt: `${yr}-12-26T23:59:59+05:30`,
    timezone: 'Asia/Kolkata',
    status: 'active',
    priority: 100,
    isPublished: true,
    isHomepageEnabled: true,
    homepagePlacement: 'hero_banner',
    workflowMode: 'multi_layer',
    recurringYearly: true,
    soundEffectUrl: '',
    assets: [
      {
        id: 'asset-xmas-bg',
        eventId: id,
        assetName: 'Winter Night Sky, Moon & Cabin Backdrop',
        assetType: 'background',
        assetFormat: 'webp',
        storageUrl: '/assets/celebrations/christmas_background.webp',
        naturalWidth: 1600,
        naturalHeight: 520,
        layerOrder: 1,
        positionX: 50,
        positionY: 50,
        width: 100,
        height: 100,
        opacity: 1,
        rotation: 0,
        scale: 1,
        blendMode: 'normal',
        animationPreset: 'none',
        animationConfig: {
          duration: 14,
          delay: 0,
          direction: 'normal',
          speed: 1,
          startX: 50,
          endX: 50,
          startY: 50,
          endY: 50,
          rotationDeg: 0,
          scaleFactor: 1,
          loopCount: 'infinite',
          sequenceOrder: 1,
          trigger: 'loop',
        },
        visibleOnDesktop: true,
        visibleOnMobile: true,
      },
      {
        id: 'asset-xmas-sparkles',
        eventId: id,
        assetName: 'Starry Sky Twinkle Highlights',
        assetType: 'particles',
        assetFormat: 'png',
        storageUrl: '',
        layerOrder: 3,
        positionX: 50,
        positionY: 45,
        width: 100,
        height: 100,
        opacity: 0.9,
        rotation: 0,
        scale: 1,
        blendMode: 'screen',
        animationPreset: 'sparkle',
        animationConfig: {
          duration: 4,
          delay: 0,
          direction: 'normal',
          speed: 1,
          startX: 50,
          endX: 50,
          startY: 50,
          endY: 50,
          rotationDeg: 0,
          scaleFactor: 1,
          loopCount: 'infinite',
          sequenceOrder: 2,
          trigger: 'loop',
          particleCount: 28,
        },
        visibleOnDesktop: true,
        visibleOnMobile: true,
      },
      {
        id: 'asset-xmas-santa',
        eventId: id,
        assetName: 'Notutorr Santa Sleigh & 3 Reindeer',
        assetType: 'character',
        assetFormat: 'png',
        storageUrl: '/assets/celebrations/christmas_santa_sleigh.png',
        naturalWidth: 579,
        naturalHeight: 194,
        layerOrder: 5,
        positionX: 34,
        positionY: 60,
        width: 48,
        height: 54,
        opacity: 1,
        rotation: 0,
        scale: 1,
        blendMode: 'normal',
        animationPreset: 'fly_across',
        animationConfig: {
          duration: 14,
          delay: 0,
          direction: 'ltr',
          speed: 1,
          startX: -28,
          endX: 128,
          startY: 61,
          endY: 57,
          rotationDeg: 0,
          scaleFactor: 1,
          loopCount: 'infinite',
          sequenceOrder: 3,
          trigger: 'loop',
          amplitude: 7,
        },
        visibleOnDesktop: true,
        visibleOnMobile: true,
      },
      {
        id: 'asset-xmas-snow',
        eventId: id,
        assetName: 'Continuous Falling Snowfall',
        assetType: 'particles',
        assetFormat: 'png',
        storageUrl: '',
        layerOrder: 8,
        positionX: 50,
        positionY: 50,
        width: 100,
        height: 100,
        opacity: 0.92,
        rotation: 0,
        scale: 1,
        blendMode: 'normal',
        animationPreset: 'falling_snow',
        animationConfig: {
          duration: 10,
          delay: 0,
          direction: 'normal',
          speed: 1,
          startX: 50,
          endX: 50,
          startY: 50,
          endY: 50,
          rotationDeg: 0,
          scaleFactor: 1,
          loopCount: 'infinite',
          sequenceOrder: 4,
          trigger: 'loop',
          particleCount: 72,
        },
        visibleOnDesktop: true,
        visibleOnMobile: true,
      },
    ],
    sceneConfig: {
      id: 'scene-xmas-default',
      eventId: id,
      sceneName: 'Notutorr Snowy Christmas Night',
      desktopConfig: {
        heightPx: 304,
        aspectRatio: '16 / 5',
        objectPosition: 'center center',
        scaleMultiplier: 1,
      },
      tabletConfig: {
        aspectRatio: '16 / 5',
        objectPosition: 'center center',
        scaleMultiplier: 1,
      },
      mobileConfig: {
        aspectRatio: '16 / 6',
        objectPosition: 'center center',
        scaleMultiplier: 1.08,
      },
      backgroundConfig: {
        baseColor: '#07142C',
        overlayOpacity: 0.06,
        blendMode: 'normal',
        animationSpeed: 1,
        showOccasionTag: false,
        occasionBadgeText: 'Merry Christmas · Notutorr',
      },
      animationDuration: 14,
      loopEnabled: true,
    },
    schedule: {
      id: 'sched-xmas-default',
      eventId: id,
      startAt: `${yr}-12-19T00:00:00+05:30`,
      endAt: `${yr}-12-26T23:59:59+05:30`,
      timezone: 'Asia/Kolkata',
      recurrenceRule: 'yearly',
      isEnabled: true,
    },
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

interface CelebrationsLocalStore {
  events: CelebrationEvent[];
  presets: CelebrationAnimationPresetItem[];
}

function upgradeLegacyDefaultChristmasIfUntouched(events: CelebrationEvent[]): {
  events: CelebrationEvent[];
  upgradedEvent: CelebrationEvent | null;
} {
  let upgradedEvent: CelebrationEvent | null = null;
  const nextEvents = events.map((ev) => {
    if (
      ev.id === 'celebration-notutorr-christmas' &&
      ev.status === 'scheduled' &&
      !ev.isPublished &&
      typeof ev.startAt === 'string' &&
      ev.startAt.includes('-12-24')
    ) {
      const fresh = createDefaultChristmasEvent();
      upgradedEvent = {
        ...ev,
        startAt: fresh.startAt,
        endAt: fresh.endAt,
        status: 'active',
        isPublished: true,
        schedule: {
          ...ev.schedule,
          startAt: fresh.startAt,
          endAt: fresh.endAt,
        },
        updatedAt: new Date().toISOString(),
      };
      return upgradedEvent;
    }
    return ev;
  });
  return { events: nextEvents, upgradedEvent };
}

function readLocalStore(): CelebrationsLocalStore {
  try {
    if (fs.existsSync(CELEBRATIONS_LOCAL_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(CELEBRATIONS_LOCAL_FILE, 'utf-8'));
      const rawEvents = Array.isArray(parsed?.events) ? parsed.events : [];
      const presets =
        Array.isArray(parsed?.presets) && parsed.presets.length > 0
          ? parsed.presets
          : SEEDED_PRESETS;
      const baseEvents = rawEvents.length > 0 ? rawEvents : [createDefaultChristmasEvent()];
      const { events, upgradedEvent } = upgradeLegacyDefaultChristmasIfUntouched(baseEvents);
      if (upgradedEvent || rawEvents.length === 0) {
        writeLocalStore({ events, presets });
      }
      return { events, presets };
    }
  } catch {
    // ignore corrupt fallback
  }
  const initial: CelebrationsLocalStore = {
    events: [createDefaultChristmasEvent()],
    presets: SEEDED_PRESETS,
  };
  writeLocalStore(initial);
  return initial;
}

function writeLocalStore(state: CelebrationsLocalStore): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${CELEBRATIONS_LOCAL_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf-8');
  fs.renameSync(tmp, CELEBRATIONS_LOCAL_FILE);
}

let pgSchemaEnsured = false;

async function ensurePgTablesAndSeed(): Promise<void> {
  if (!isPostgresEnabled() || pgSchemaEnsured) return;
  const p = getPool();
  await p.query(`
    CREATE TABLE IF NOT EXISTS celebration_events (
      id TEXT PRIMARY KEY,
      event_name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'custom',
      event_date TEXT NOT NULL DEFAULT '',
      start_at TIMESTAMPTZ NOT NULL,
      end_at TIMESTAMPTZ NOT NULL,
      timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
      status TEXT NOT NULL DEFAULT 'draft',
      priority INTEGER NOT NULL DEFAULT 10,
      is_published BOOLEAN NOT NULL DEFAULT FALSE,
      is_homepage_enabled BOOLEAN NOT NULL DEFAULT TRUE,
      recurring_yearly BOOLEAN NOT NULL DEFAULT FALSE,
      workflow_mode TEXT NOT NULL DEFAULT 'multi_layer',
      homepage_placement TEXT NOT NULL DEFAULT 'hero_banner',
      sound_effect_url TEXT NOT NULL DEFAULT '',
      payload JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS celebration_assets (
      id TEXT PRIMARY KEY,
      event_id TEXT NOT NULL REFERENCES celebration_events(id) ON DELETE CASCADE,
      asset_name TEXT NOT NULL,
      asset_type TEXT NOT NULL DEFAULT 'character',
      asset_format TEXT NOT NULL DEFAULT 'png',
      storage_url TEXT NOT NULL,
      layer_order INTEGER NOT NULL DEFAULT 1,
      position_x NUMERIC(6,2) NOT NULL DEFAULT 50,
      position_y NUMERIC(6,2) NOT NULL DEFAULT 50,
      width NUMERIC(6,2) NOT NULL DEFAULT 40,
      height NUMERIC(6,2) NOT NULL DEFAULT 40,
      opacity NUMERIC(4,2) NOT NULL DEFAULT 1,
      rotation NUMERIC(6,2) NOT NULL DEFAULT 0,
      scale NUMERIC(5,2) NOT NULL DEFAULT 1,
      animation_preset TEXT NOT NULL DEFAULT 'none',
      animation_config JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS celebration_scenes (
      id TEXT PRIMARY KEY,
      event_id TEXT NOT NULL UNIQUE REFERENCES celebration_events(id) ON DELETE CASCADE,
      scene_name TEXT NOT NULL DEFAULT 'Primary Scene',
      desktop_config JSONB NOT NULL DEFAULT '{}'::jsonb,
      tablet_config JSONB NOT NULL DEFAULT '{}'::jsonb,
      mobile_config JSONB NOT NULL DEFAULT '{}'::jsonb,
      background_config JSONB NOT NULL DEFAULT '{}'::jsonb,
      animation_duration NUMERIC(6,2) NOT NULL DEFAULT 14,
      loop_enabled BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS celebration_schedules (
      id TEXT PRIMARY KEY,
      event_id TEXT NOT NULL UNIQUE REFERENCES celebration_events(id) ON DELETE CASCADE,
      start_at TIMESTAMPTZ NOT NULL,
      end_at TIMESTAMPTZ NOT NULL,
      timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
      recurrence_rule TEXT NOT NULL DEFAULT 'none',
      is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS celebration_animation_presets (
      id TEXT PRIMARY KEY,
      preset_name TEXT NOT NULL,
      preset_type TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      configuration JSONB NOT NULL DEFAULT '{}'::jsonb,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const countPresets = await p.query('SELECT COUNT(*)::int AS cnt FROM celebration_animation_presets');
  if ((countPresets.rows[0]?.cnt || 0) === 0) {
    for (const pr of SEEDED_PRESETS) {
      await p.query(
        `INSERT INTO celebration_animation_presets (id, preset_name, preset_type, description, configuration, is_active)
         VALUES ($1, $2, $3, $4, $5::jsonb, $6) ON CONFLICT (id) DO NOTHING`,
        [pr.id, pr.presetName, pr.presetType, pr.description, JSON.stringify(pr.configuration), pr.isActive]
      );
    }
  }

  const countEvents = await p.query('SELECT COUNT(*)::int AS cnt FROM celebration_events');
  if ((countEvents.rows[0]?.cnt || 0) === 0) {
    await upsertEventToPostgres(createDefaultChristmasEvent());
  } else {
    const legacyRes = await p.query(
      `SELECT payload FROM celebration_events WHERE id = 'celebration-notutorr-christmas' LIMIT 1`
    );
    const existing = legacyRes.rows[0]?.payload as CelebrationEvent | undefined;
    if (existing) {
      const { upgradedEvent } = upgradeLegacyDefaultChristmasIfUntouched([existing]);
      if (upgradedEvent) {
        await upsertEventToPostgres(upgradedEvent);
      }
    }
  }

  pgSchemaEnsured = true;
}

async function upsertEventToPostgres(ev: CelebrationEvent): Promise<void> {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    await client.query(
      `INSERT INTO celebration_events (
        id, event_name, description, category, event_date, start_at, end_at, timezone,
        status, priority, is_published, is_homepage_enabled, recurring_yearly,
        workflow_mode, homepage_placement, sound_effect_url, payload, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17::jsonb,$18,$19)
      ON CONFLICT (id) DO UPDATE SET
        event_name=EXCLUDED.event_name,
        description=EXCLUDED.description,
        category=EXCLUDED.category,
        event_date=EXCLUDED.event_date,
        start_at=EXCLUDED.start_at,
        end_at=EXCLUDED.end_at,
        timezone=EXCLUDED.timezone,
        status=EXCLUDED.status,
        priority=EXCLUDED.priority,
        is_published=EXCLUDED.is_published,
        is_homepage_enabled=EXCLUDED.is_homepage_enabled,
        recurring_yearly=EXCLUDED.recurring_yearly,
        workflow_mode=EXCLUDED.workflow_mode,
        homepage_placement=EXCLUDED.homepage_placement,
        sound_effect_url=EXCLUDED.sound_effect_url,
        payload=EXCLUDED.payload,
        updated_at=EXCLUDED.updated_at`,
      [
        ev.id,
        ev.eventName,
        ev.description || '',
        ev.category,
        ev.eventDate || '',
        ev.startAt,
        ev.endAt,
        ev.timezone || 'Asia/Kolkata',
        ev.status,
        ev.priority,
        ev.isPublished,
        ev.isHomepageEnabled,
        ev.recurringYearly,
        ev.workflowMode,
        ev.homepagePlacement,
        ev.soundEffectUrl || '',
        JSON.stringify(ev),
        ev.createdAt,
        ev.updatedAt,
      ]
    );

    await client.query('DELETE FROM celebration_assets WHERE event_id = $1', [ev.id]);
    for (const a of ev.assets || []) {
      await client.query(
        `INSERT INTO celebration_assets (
          id, event_id, asset_name, asset_type, asset_format, storage_url, layer_order,
          position_x, position_y, width, height, opacity, rotation, scale,
          animation_preset, animation_config
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16::jsonb)`,
        [
          a.id,
          ev.id,
          a.assetName,
          a.assetType,
          a.assetFormat,
          a.storageUrl || '',
          a.layerOrder,
          a.positionX,
          a.positionY,
          a.width,
          a.height,
          a.opacity,
          a.rotation,
          a.scale,
          a.animationPreset,
          JSON.stringify(a.animationConfig || {}),
        ]
      );
    }

    const sc = ev.sceneConfig;
    if (sc) {
      await client.query(
        `INSERT INTO celebration_scenes (
          id, event_id, scene_name, desktop_config, tablet_config, mobile_config,
          background_config, animation_duration, loop_enabled, updated_at
        ) VALUES ($1,$2,$3,$4::jsonb,$5::jsonb,$6::jsonb,$7::jsonb,$8,$9,NOW())
        ON CONFLICT (event_id) DO UPDATE SET
          scene_name=EXCLUDED.scene_name,
          desktop_config=EXCLUDED.desktop_config,
          tablet_config=EXCLUDED.tablet_config,
          mobile_config=EXCLUDED.mobile_config,
          background_config=EXCLUDED.background_config,
          animation_duration=EXCLUDED.animation_duration,
          loop_enabled=EXCLUDED.loop_enabled,
          updated_at=NOW()`,
        [
          sc.id || `scene-${ev.id}`,
          ev.id,
          sc.sceneName || ev.eventName,
          JSON.stringify(sc.desktopConfig || {}),
          JSON.stringify(sc.tabletConfig || {}),
          JSON.stringify(sc.mobileConfig || {}),
          JSON.stringify(sc.backgroundConfig || {}),
          sc.animationDuration || 14,
          sc.loopEnabled !== false,
        ]
      );
    }

    const sch = ev.schedule;
    if (sch) {
      await client.query(
        `INSERT INTO celebration_schedules (
          id, event_id, start_at, end_at, timezone, recurrence_rule, is_enabled, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,NOW())
        ON CONFLICT (event_id) DO UPDATE SET
          start_at=EXCLUDED.start_at,
          end_at=EXCLUDED.end_at,
          timezone=EXCLUDED.timezone,
          recurrence_rule=EXCLUDED.recurrence_rule,
          is_enabled=EXCLUDED.is_enabled,
          updated_at=NOW()`,
        [
          sch.id || `sched-${ev.id}`,
          ev.id,
          sch.startAt || ev.startAt,
          sch.endAt || ev.endAt,
          sch.timezone || ev.timezone || 'Asia/Kolkata',
          ev.recurringYearly ? 'yearly' : sch.recurrenceRule || 'none',
          sch.isEnabled !== false,
        ]
      );
    }

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

async function listAllEventsAndPresets(): Promise<{
  events: CelebrationEvent[];
  presets: CelebrationAnimationPresetItem[];
}> {
  if (!isPostgresEnabled()) {
    return readLocalStore();
  }
  await ensurePgTablesAndSeed();
  const p = getPool();
  const [evRows, prRows] = await Promise.all([
    p.query('SELECT payload FROM celebration_events ORDER BY priority DESC, updated_at DESC'),
    p.query('SELECT * FROM celebration_animation_presets WHERE is_active = TRUE ORDER BY id ASC'),
  ]);
  const events: CelebrationEvent[] = evRows.rows
    .map((r) => r.payload)
    .filter((e) => e && e.id);
  const presets: CelebrationAnimationPresetItem[] =
    prRows.rows.length > 0
      ? prRows.rows.map((r) => ({
          id: r.id,
          presetName: r.preset_name,
          presetType: r.preset_type,
          description: r.description || '',
          configuration: r.configuration || {},
          isActive: r.is_active !== false,
        }))
      : SEEDED_PRESETS;
  return { events, presets };
}

function isWithinScheduleWindow(ev: CelebrationEvent, nowMs: number): boolean {
  if (!ev.isPublished || !ev.isHomepageEnabled) return false;
  if (ev.status === 'paused' || ev.status === 'draft' || ev.status === 'completed') return false;

  const startMs = Date.parse(ev.startAt);
  const endMs = Date.parse(ev.endAt);
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
    return ev.status === 'active';
  }

  if (nowMs >= startMs && nowMs <= endMs) return true;

  if (ev.recurringYearly || ev.schedule?.recurrenceRule === 'yearly') {
    const nowYear = new Date(nowMs).getUTCFullYear();
    for (const candidateYear of [nowYear - 1, nowYear, nowYear + 1]) {
      const sDate = new Date(startMs);
      const eDate = new Date(endMs);
      const yearSpan = eDate.getUTCFullYear() - sDate.getUTCFullYear();
      const sCand = new Date(sDate);
      sCand.setUTCFullYear(candidateYear);
      const eCand = new Date(eDate);
      eCand.setUTCFullYear(candidateYear + yearSpan);
      if (nowMs >= sCand.getTime() && nowMs <= eCand.getTime()) {
        return true;
      }
    }
  }

  return false;
}

function computeDerivedStatus(ev: CelebrationEvent, nowMs: number): CelebrationEvent['status'] {
  if (ev.status === 'paused' || ev.status === 'draft') return ev.status;
  if (isWithinScheduleWindow(ev, nowMs)) return 'active';
  if (!ev.isPublished) return 'draft';
  const startMs = Date.parse(ev.startAt);
  const endMs = Date.parse(ev.endAt);
  if (!Number.isNaN(endMs) && nowMs > endMs && !ev.recurringYearly) {
    return 'completed';
  }
  if (!Number.isNaN(startMs) && nowMs < startMs) {
    return 'scheduled';
  }
  return ev.status;
}

function extractImageDimensions(buffer: Buffer, format: CelebrationAssetFormat): { width?: number; height?: number } {
  try {
    if (format === 'png' && buffer.length >= 24 && buffer.toString('ascii', 12, 16) === 'IHDR') {
      return {
        width: buffer.readUInt32BE(16),
        height: buffer.readUInt32BE(20),
      };
    }
    if (format === 'gif' && buffer.length >= 10) {
      return {
        width: buffer.readUInt16LE(6),
        height: buffer.readUInt16LE(8),
      };
    }
    if (format === 'jpg') {
      let i = 2;
      while (i + 9 < buffer.length) {
        if (buffer[i] !== 0xff) break;
        const marker = buffer[i + 1];
        const len = buffer.readUInt16BE(i + 2);
        if (marker >= 0xc0 && marker <= 0xc3) {
          return {
            height: buffer.readUInt16BE(i + 5),
            width: buffer.readUInt16BE(i + 7),
          };
        }
        i += 2 + len;
      }
    }
  } catch {
    // ignore malformed headers
  }
  return {};
}

// ============================================================================
// PUBLIC ROUTE: Active Homepage Seasonal Celebration Evaluation
// ============================================================================
celebrationsRouter.get('/active', async (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  try {
    const { events, presets } = await listAllEventsAndPresets();
    const nowMs = Date.now();

    const activeCandidates = events
      .filter((ev) => isWithinScheduleWindow(ev, nowMs))
      .sort((a, b) => {
        if ((b.priority || 0) !== (a.priority || 0)) {
          return (b.priority || 0) - (a.priority || 0);
        }
        return Date.parse(b.updatedAt || '') - Date.parse(a.updatedAt || '');
      });

    const activeEvent = activeCandidates[0] || null;
    const upcomingEvents = events
      .filter((ev) => ev.isPublished && !isWithinScheduleWindow(ev, nowMs) && Date.parse(ev.startAt) > nowMs)
      .sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt));

    return res.json({
      success: true,
      data: {
        activeEvent: activeEvent ? { ...activeEvent, status: 'active' } : null,
        nextUpcoming: upcomingEvents[0] || null,
        presets,
      },
    });
  } catch (err: any) {
    console.error('GET /api/celebrations/active error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load active celebration.' });
  }
});

// ============================================================================
// ADMIN ROUTES (Protected via requireAdminAuth)
// ============================================================================
celebrationsRouter.get('/admin', requireAdminAuth, async (_req: Request, res: Response) => {
  try {
    const { events, presets } = await listAllEventsAndPresets();
    const nowMs = Date.now();
    const enriched = events.map((ev) => ({
      ...ev,
      status: computeDerivedStatus(ev, nowMs),
    }));

    const summary = {
      activeCount: enriched.filter((e) => e.status === 'active').length,
      upcomingCount: enriched.filter(
        (e) => e.status === 'scheduled' && Date.parse(e.startAt) > nowMs
      ).length,
      scheduledCount: enriched.filter((e) => e.status === 'scheduled').length,
      draftCount: enriched.filter((e) => e.status === 'draft').length,
      completedCount: enriched.filter((e) => e.status === 'completed').length,
      totalAssetsCount: enriched.reduce((acc, e) => acc + (Array.isArray(e.assets) ? e.assets.length : 0), 0),
    };

    return res.json({
      success: true,
      data: {
        events: enriched,
        presets,
        summary,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load celebrations dashboard.' });
  }
});

celebrationsRouter.post('/admin/events', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const body = req.body || {};
    if (!body.eventName || !String(body.eventName).trim()) {
      return res.status(400).json({ success: false, message: 'Event name is required.' });
    }

    const nowIso = new Date().toISOString();
    const id = body.id || `celeb-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const startAt = body.startAt || nowIso;
    const endAt = body.endAt || new Date(Date.now() + 3 * 86400_000).toISOString();
    const isPublished = Boolean(body.isPublished);

    const newEvent: CelebrationEvent = {
      id,
      eventName: String(body.eventName).trim(),
      description: String(body.description || '').trim(),
      category: body.category || 'custom',
      eventDate: body.eventDate || nowIso.slice(0, 10),
      startAt,
      endAt,
      timezone: body.timezone || 'Asia/Kolkata',
      status: isPublished
        ? isWithinScheduleWindow({ ...body, startAt, endAt, isPublished: true, isHomepageEnabled: body.isHomepageEnabled !== false } as any, Date.now())
          ? 'active'
          : 'scheduled'
        : body.status || 'draft',
      priority: Number(body.priority ?? 10),
      isPublished,
      isHomepageEnabled: body.isHomepageEnabled !== false,
      homepagePlacement: body.homepagePlacement || 'hero_banner',
      workflowMode: body.workflowMode || 'multi_layer',
      recurringYearly: Boolean(body.recurringYearly),
      soundEffectUrl: String(body.soundEffectUrl || ''),
      assets: Array.isArray(body.assets)
        ? body.assets.map((a: any, idx: number) => ({ ...a, eventId: id, layerOrder: a.layerOrder ?? idx + 1 }))
        : [],
      sceneConfig: {
        id: body.sceneConfig?.id || `scene-${id}`,
        eventId: id,
        sceneName: body.sceneConfig?.sceneName || String(body.eventName).trim(),
        desktopConfig: body.sceneConfig?.desktopConfig || { aspectRatio: '16 / 5', scaleMultiplier: 1 },
        tabletConfig: body.sceneConfig?.tabletConfig || { aspectRatio: '16 / 5', scaleMultiplier: 1 },
        mobileConfig: body.sceneConfig?.mobileConfig || { aspectRatio: '16 / 6', scaleMultiplier: 1.05 },
        backgroundConfig: {
          baseColor: '#071226',
          overlayOpacity: 0.08,
          blendMode: 'normal',
          animationSpeed: 1,
          ...(body.sceneConfig?.backgroundConfig || {}),
        },
        animationDuration: Number(body.sceneConfig?.animationDuration || 14),
        loopEnabled: body.sceneConfig?.loopEnabled !== false,
      },
      schedule: {
        id: body.schedule?.id || `sched-${id}`,
        eventId: id,
        startAt,
        endAt,
        timezone: body.timezone || 'Asia/Kolkata',
        recurrenceRule: body.recurringYearly ? 'yearly' : 'none',
        isEnabled: body.schedule?.isEnabled !== false,
      },
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    if (isPostgresEnabled()) {
      await ensurePgTablesAndSeed();
      await upsertEventToPostgres(newEvent);
    } else {
      const store = readLocalStore();
      store.events.unshift(newEvent);
      writeLocalStore(store);
    }

    broadcastPlatformConfigUpdate(nowIso, { kind: 'sync', revision: `celeb-${Date.now()}` });
    return res.status(201).json({ success: true, data: newEvent });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to create celebration.' });
  }
});

celebrationsRouter.put('/admin/events/:id', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const body = req.body || {};
    const nowIso = new Date().toISOString();
    const { events } = await listAllEventsAndPresets();
    const existing = events.find((e) => e.id === id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Celebration event not found.' });
    }

    const updated: CelebrationEvent = {
      ...existing,
      ...body,
      id,
      assets: Array.isArray(body.assets) ? body.assets.map((a: any) => ({ ...a, eventId: id })) : existing.assets,
      sceneConfig: body.sceneConfig ? { ...existing.sceneConfig, ...body.sceneConfig, eventId: id } : existing.sceneConfig,
      schedule: {
        ...existing.schedule,
        ...(body.schedule || {}),
        startAt: body.startAt || existing.startAt,
        endAt: body.endAt || existing.endAt,
        timezone: body.timezone || existing.timezone,
        recurrenceRule:
          typeof body.recurringYearly === 'boolean'
            ? body.recurringYearly
              ? 'yearly'
              : 'none'
            : existing.schedule?.recurrenceRule || 'none',
      },
      updatedAt: nowIso,
    };

    if (isPostgresEnabled()) {
      await ensurePgTablesAndSeed();
      await upsertEventToPostgres(updated);
    } else {
      const store = readLocalStore();
      store.events = store.events.map((e) => (e.id === id ? updated : e));
      writeLocalStore(store);
    }

    broadcastPlatformConfigUpdate(nowIso, { kind: 'sync', revision: `celeb-${Date.now()}` });
    return res.json({ success: true, data: updated });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update celebration.' });
  }
});

celebrationsRouter.post('/admin/events/:id/publish', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const activateImmediately = Boolean(req.body?.activateNow);
    const nowIso = new Date().toISOString();
    const { events } = await listAllEventsAndPresets();
    const existing = events.find((e) => e.id === id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Celebration event not found.' });
    }

    const startAt = activateImmediately && Date.parse(existing.startAt) > Date.now()
      ? nowIso
      : existing.startAt;
    const endAt = activateImmediately && Date.parse(existing.endAt) < Date.now()
      ? new Date(Date.now() + 2 * 86400_000).toISOString()
      : existing.endAt;

    const updated: CelebrationEvent = {
      ...existing,
      startAt,
      endAt,
      isPublished: true,
      isHomepageEnabled: true,
      status: activateImmediately || isWithinScheduleWindow({ ...existing, startAt, endAt, isPublished: true, isHomepageEnabled: true, status: 'active' }, Date.now())
        ? 'active'
        : 'scheduled',
      schedule: { ...existing.schedule, startAt, endAt, isEnabled: true },
      updatedAt: nowIso,
    };

    if (isPostgresEnabled()) {
      await ensurePgTablesAndSeed();
      await upsertEventToPostgres(updated);
    } else {
      const store = readLocalStore();
      store.events = store.events.map((e) => (e.id === id ? updated : e));
      writeLocalStore(store);
    }

    broadcastPlatformConfigUpdate(nowIso, { kind: 'sync', revision: `celeb-${Date.now()}` });
    return res.json({
      success: true,
      message: updated.status === 'active' ? `${updated.eventName} is now live on the homepage!` : `${updated.eventName} published & scheduled!`,
      data: updated,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to publish celebration.' });
  }
});

celebrationsRouter.post('/admin/events/:id/pause', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const pauseFlag = typeof req.body?.paused === 'boolean' ? req.body.paused : true;
    const nowIso = new Date().toISOString();
    const { events } = await listAllEventsAndPresets();
    const existing = events.find((e) => e.id === id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Celebration event not found.' });
    }

    const updated: CelebrationEvent = {
      ...existing,
      status: pauseFlag ? 'paused' : isWithinScheduleWindow({ ...existing, status: 'active' }, Date.now()) ? 'active' : 'scheduled',
      updatedAt: nowIso,
    };

    if (isPostgresEnabled()) {
      await ensurePgTablesAndSeed();
      await upsertEventToPostgres(updated);
    } else {
      const store = readLocalStore();
      store.events = store.events.map((e) => (e.id === id ? updated : e));
      writeLocalStore(store);
    }

    broadcastPlatformConfigUpdate(nowIso, { kind: 'sync', revision: `celeb-${Date.now()}` });
    return res.json({ success: true, data: updated });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update celebration pause state.' });
  }
});

celebrationsRouter.post('/admin/events/:id/stop', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const nowIso = new Date().toISOString();
    const { events } = await listAllEventsAndPresets();
    const existing = events.find((e) => e.id === id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Celebration event not found.' });
    }

    const updated: CelebrationEvent = {
      ...existing,
      status: 'draft',
      isPublished: false,
      isHomepageEnabled: false,
      updatedAt: nowIso,
    };

    if (isPostgresEnabled()) {
      await ensurePgTablesAndSeed();
      await upsertEventToPostgres(updated);
    } else {
      const store = readLocalStore();
      store.events = store.events.map((e) => (e.id === id ? updated : e));
      writeLocalStore(store);
    }

    broadcastPlatformConfigUpdate(nowIso, { kind: 'sync', revision: `celeb-${Date.now()}` });
    return res.json({
      success: true,
      message: `${updated.eventName} stopped on homescreen. Default homepage banner restored.`,
      data: updated,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to stop celebration.' });
  }
});

celebrationsRouter.delete('/admin/events/:id', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const nowIso = new Date().toISOString();
    if (isPostgresEnabled()) {
      await ensurePgTablesAndSeed();
      await getPool().query('DELETE FROM celebration_events WHERE id = $1', [id]);
    } else {
      const store = readLocalStore();
      store.events = store.events.filter((e) => e.id !== id);
      writeLocalStore(store);
    }
    broadcastPlatformConfigUpdate(nowIso, { kind: 'sync', revision: `celeb-${Date.now()}` });
    return res.json({ success: true, message: 'Celebration deleted.' });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete celebration.' });
  }
});

// Asset Upload (PNG, SVG, WebP, GIF, MP4, WebM, Audio — validates extension & max size 25MB)
celebrationsRouter.post('/admin/upload', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const { fileName, mimeType, base64Data } = req.body || {};
    if (!fileName || !base64Data) {
      return res.status(400).json({ success: false, message: 'fileName and base64Data are required.' });
    }

    const ext = path.extname(String(fileName)).toLowerCase();
    const detectedFormat = ALLOWED_FORMATS[ext];
    if (!detectedFormat) {
      return res.status(400).json({
        success: false,
        message: `Unsupported file format "${ext}". Allowed: ${Object.keys(ALLOWED_FORMATS).join(', ')}`,
      });
    }

    const cleanBase64 = String(base64Data).includes(',') ? String(base64Data).split(',')[1] : String(base64Data);
    const buffer = Buffer.from(cleanBase64, 'base64');
    if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
      return res.status(400).json({
        success: false,
        message: 'Uploaded asset must be between 1 byte and 25 MB.',
      });
    }

    const safeName = `${Date.now()}-${String(fileName).replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const dims = extractImageDimensions(buffer, detectedFormat);

    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (supabaseUrl && serviceKey) {
      const bucket = 'celebration-assets';
      const uploadRes = await fetch(`${supabaseUrl}/storage/v1/object/${bucket}/${safeName}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${serviceKey}`,
          'Content-Type': mimeType || 'application/octet-stream',
          'x-upsert': 'true',
        },
        body: buffer,
      });
      if (uploadRes.ok) {
        return res.json({
          success: true,
          storage: 'supabase-storage',
          assetFormat: detectedFormat,
          storageUrl: `${supabaseUrl}/storage/v1/object/public/${bucket}/${safeName}`,
          ...dims,
        });
      }
    }

    if (!fs.existsSync(CELEBRATIONS_UPLOADS_DIR)) {
      fs.mkdirSync(CELEBRATIONS_UPLOADS_DIR, { recursive: true });
    }
    fs.writeFileSync(path.join(CELEBRATIONS_UPLOADS_DIR, safeName), buffer);

    return res.json({
      success: true,
      storage: 'local-uploads',
      assetFormat: detectedFormat,
      storageUrl: `/uploads/celebrations/${safeName}`,
      ...dims,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Celebration asset upload failed.' });
  }
});

// AI-Assisted Segmentation for Single-Image Workflow (honest bounding & motion suggestions)
celebrationsRouter.post('/admin/segment', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const { imageUrl, base64Data, eventName } = req.body || {};
    const geminiKey = process.env.GEMINI_API_KEY;

    let suggestions: SegmentedObjectSuggestion[] = [];
    let aiPowered = false;

    if (geminiKey && (base64Data || (typeof imageUrl === 'string' && imageUrl.startsWith('data:image')))) {
      try {
        const cleanB64 = String(base64Data || imageUrl).split(',')[1] || '';
        const mimeMatch = String(base64Data || imageUrl).match(/^data:(image\/[a-zA-Z+]+);base64,/);
        const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';

        const apiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `Analyze this seasonal banner illustration for "${eventName || 'Notutorr Celebration'}". Identify up to 3 distinct visual focal regions (e.g. main character, glowing sky/moon, festive tree/decor) and return ONLY strict JSON array: [{"label":"...", "suggestedType":"character|decoration|foreground", "suggestedPreset":"float|fly_across|pulse|sparkle|parallax|bounce", "box":{"x":number,"y":number,"width":number,"height":number}, "confidence":0.85}] where box values are 0-100 percentages. Notice flattened images cannot have hidden background reconstructed unless separate cutouts are uploaded.`,
                    },
                    { inline_data: { mime_type: mime, data: cleanB64 } },
                  ],
                },
              ],
            }),
          }
        );
        const apiJson: any = await apiRes.json();
        const rawText = apiJson?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const jsonMatch = rawText.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          if (Array.isArray(parsed)) {
            suggestions = parsed.slice(0, 4).map((item: any, idx: number) => ({
              id: `seg-${Date.now()}-${idx}`,
              label: String(item.label || `Focal Object ${idx + 1}`),
              suggestedType: item.suggestedType || 'decoration',
              suggestedPreset: item.suggestedPreset || 'float',
              box: {
                x: Number(item.box?.x ?? 25),
                y: Number(item.box?.y ?? 25),
                width: Number(item.box?.width ?? 30),
                height: Number(item.box?.height ?? 35),
              },
              confidence: Number(item.confidence ?? 0.8),
            }));
            aiPowered = true;
          }
        }
      } catch {
        // graceful fallback below
      }
    }

    if (suggestions.length === 0) {
      suggestions = [
        {
          id: `seg-${Date.now()}-1`,
          label: 'Ambient Particle Layer (Snow / Confetti / Sparkles)',
          suggestedType: 'particles',
          suggestedPreset: 'sparkle',
          box: { x: 0, y: 0, width: 100, height: 100 },
          confidence: 0.92,
        },
        {
          id: `seg-${Date.now()}-2`,
          label: 'Subtle Scene Horizon Parallax',
          suggestedType: 'main_scene',
          suggestedPreset: 'parallax',
          box: { x: 5, y: 10, width: 90, height: 80 },
          confidence: 0.88,
        },
      ];
    }

    return res.json({
      success: true,
      aiPowered,
      note: aiPowered
        ? 'Detected focal objects. For independent character flight without duplicating background pixels, upload separate transparent PNG/SVG layers in Multi-Layer workflow.'
        : 'Single flattened artwork uses subtle scene-level motion + atmospheric particle effects. Upload transparent PNG/SVG layers in Multi-Layer workflow for independent moving characters.',
      suggestions,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Segmentation analysis failed.' });
  }
});
