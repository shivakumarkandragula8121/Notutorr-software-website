import 'dotenv/config';
import 'dotenv/config';
import http from 'http';
import path from 'path';
import fs from 'fs';
import express, { Request, Response, NextFunction } from 'express';
import { db } from './database/db';
import { isPostgresEnabled } from './database/pgAdapter';
import { homeRouter } from './routes/homeRouter';
import { aspirantsRouter } from './routes/aspirantsRouter';
import { currentAffairsRouter } from './routes/currentAffairsRouter';
import { pyqsRouter } from './routes/pyqsRouter';
import { testSeriesRouter } from './routes/testSeriesRouter';
import { softwareUpdatesRouter } from './routes/softwareUpdatesRouter';
import { notificationsRouter } from './routes/notificationsRouter';
import { websiteRouter } from './routes/websiteRouter';
import { authRouter } from './routes/authRouter';
import { requireAdminAuth } from './middleware/adminAuth';
import { createRateLimiter } from './middleware/rateLimit';

export const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3031;
const HOST = '0.0.0.0';

// Body parsing middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Security & CORS Middleware
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use((req: Request, res: Response, next: NextFunction) => {
  const origin = req.headers.origin;
  if (allowedOrigins.length === 0) {
    res.header('Access-Control-Allow-Origin', '*');
  } else if (origin && allowedOrigins.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
    res.header('Vary', 'Origin');
  }
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, X-File-Name, X-Version');
  res.header('X-Content-Type-Options', 'nosniff');
  res.header('X-Frame-Options', 'SAMEORIGIN');
  res.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Global API rate limit (300 req/min per IP)
app.use('/api', createRateLimiter(300, 60 * 1000));

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'online',
    software: 'Notutorr Study Space API Backend',
    version: 'v2.5.0',
    database: isPostgresEnabled() ? 'supabase-postgres' : 'local-json',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
  });
});

// Admin auth routes
app.use('/api/admin', authRouter);

// Protect sensitive admin GETs and all mutating API routes (except public contact/feedback/login)
const PUBLIC_MUTATION_PATHS = new Set([
  '/api/admin/login',
  '/api/website/contact',
  '/api/software-updates/feedback',
]);
const ADMIN_ONLY_GET_PATHS = new Set([
  '/api/website/inquiries',
  '/api/aspirants/export/csv',
]);

app.use('/api', (req: Request, res: Response, next: NextFunction) => {
  const fullPath = req.baseUrl + req.path;
  if (req.method === 'GET') {
    if (ADMIN_ONLY_GET_PATHS.has(fullPath)) {
      return requireAdminAuth(req, res, next);
    }
    return next();
  }
  if (req.method === 'OPTIONS' || PUBLIC_MUTATION_PATHS.has(fullPath)) {
    return next();
  }
  return requireAdminAuth(req, res, next);
});

// API Routes
app.use('/api/home', homeRouter);
app.use('/api/aspirants', aspirantsRouter);
app.use('/api/current-affairs', currentAffairsRouter);
app.use('/api/pyqs', pyqsRouter);
app.use('/api/test-series', testSeriesRouter);
app.use('/api/software-updates', softwareUpdatesRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api', websiteRouter);

// Coming Soon gate middleware (enabled when COMING_SOON=true)
const PREVIEW_COOKIE_NAME = 'notutorr_preview';
const ASSET_EXT_REGEX = /\.(js|mjs|cjs|css|png|jpe?g|gif|svg|ico|webp|woff2?|ttf|eot|json|map|txt|xml|pdf)$/i;

function parseCookies(cookieHeader?: string): Record<string, string> {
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

app.use((req: Request, res: Response, next: NextFunction) => {
  const isComingSoon = String(process.env.COMING_SOON || '').toLowerCase() === 'true';
  if (!isComingSoon) {
    return next();
  }

  const previewSecret = process.env.PREVIEW_SECRET || 'notutorr-team-preview';

  // Allow exiting preview mode via ?exit_preview=1
  if (req.query.exit_preview === '1') {
    res.clearCookie(PREVIEW_COOKIE_NAME, { path: '/' });
    return res.redirect(302, req.path || '/');
  }

  // Allow team members to unlock the live developing site via ?preview=<PREVIEW_SECRET>
  if (typeof req.query.preview === 'string' && req.query.preview === previewSecret) {
    res.cookie(PREVIEW_COOKIE_NAME, previewSecret, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
    return res.redirect(302, req.path || '/');
  }

  // Always allow API routes and static asset files (images, CSS, JS, fonts, icons)
  if (req.path.startsWith('/api') || req.path.startsWith('/assets/') || ASSET_EXT_REGEX.test(req.path)) {
    return next();
  }

  // Allow requests with a valid team preview cookie
  const cookies = parseCookies(req.headers.cookie);
  if (cookies[PREVIEW_COOKIE_NAME] === previewSecret) {
    return next();
  }

  // Serve the Coming Soon page for all other public page requests
  const distComingSoon = path.resolve(process.cwd(), 'dist', 'coming-soon.html');
  const publicComingSoon = path.resolve(process.cwd(), 'public', 'coming-soon.html');
  const targetFile = fs.existsSync(distComingSoon) ? distComingSoon : publicComingSoon;

  if (fs.existsSync(targetFile)) {
    return res.status(200).sendFile(targetFile);
  }

  return next();
});

// Serve frontend static assets in production if dist directory exists
const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));

  // SPA fallback for non-API routes
  app.get('*', (req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    const indexPath = path.join(distDir, 'index.html');
    if (fs.existsSync(indexPath)) {
      return res.sendFile(indexPath);
    }
    next();
  });
}

// 404 handler for unmatched API routes
app.use('/api/*', (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `API endpoint ${req.method} ${req.baseUrl} not found`,
  });
});

// Start Server if run directly
if (process.env.NODE_ENV !== 'test') {
  const httpServer = http.createServer(app);

  httpServer.on('error', (err: any) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`[Notutorr Server] Port ${PORT} is already in use by an active backend instance. Reusing existing running server.`);
    } else {
      console.error('[Notutorr Server] Server error:', err);
    }
  });

  try {
    // Bind HTTP port immediately so Hostinger/Render/Railway health checks pass without delay
    httpServer.listen(PORT, HOST, () => {
      console.log(`\n==================================================`);
      console.log(`🚀 Notutorr Backend & Web Server Live!`);
      console.log(`📡 URL: http://${HOST}:${PORT}`);
      console.log(`🩺 Health: http://${HOST}:${PORT}/api/health`);
      console.log(`📁 Database: ${isPostgresEnabled() ? 'Supabase PostgreSQL' : 'data/notutorr_database.json'}`);
      console.log(`==================================================\n`);
    });

    // Hydrate from Supabase PostgreSQL asynchronously in the background
    db.init().catch((err) => {
      console.error('[Notutorr Server] Background DB init error:', err);
    });
  } catch (err: any) {
    if (err.code === 'EADDRINUSE') {
      console.warn(`[Notutorr Server] Port ${PORT} already active.`);
    } else {
      console.error('[Notutorr Server] Failed to listen:', err);
    }
  }
}
