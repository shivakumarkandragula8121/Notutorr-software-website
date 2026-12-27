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
import { studentAuthRouter } from './routes/studentAuthRouter';
import { coursesRouter } from './routes/coursesRouter';
import { notebooksRouter } from './routes/notebooksRouter';
import { notebookSystemRouter } from './routes/notebookSystemRouter';
import { paymentsRouter } from './routes/paymentsRouter';
import { studyPlansRouter } from './routes/studyPlansRouter';
import { downloadsRouter } from './routes/downloadsRouter';
import { toppersRouter } from './routes/toppersRouter';
import { officersSpaceRouter } from './routes/officersSpaceRouter';
import { fiveAmClubRouter } from './routes/fiveAmClubRouter';
import { studyverseRouter } from './routes/studyverseRouter';
import { learningSpaceRouter } from './routes/learningSpaceRouter';
import { learningSpaceCmsRouter } from './routes/learningSpaceCmsRouter';
import { journalRouter } from './routes/journalRouter';
import { skillsRouter } from './routes/skillsRouter';
import { habitsRouter } from './routes/habitsRouter';
import { userManagementRouter } from './routes/userManagementRouter';
import { helpDeskRouter } from './routes/helpDeskRouter';
import { aiTutorRouter } from './routes/aiTutorRouter';
import { examinerRouter } from './routes/examinerRouter';
import { agentsRouter } from './routes/agentsRouter';
import { startCaDailyScheduler } from './services/agents/caDailyScheduler';
import { practiceCmsRouter } from './routes/practiceCmsRouter';
import { focusTimerRouter } from './routes/focusTimerRouter';
import { liveTestsRouter } from './routes/liveTestsRouter';
import { examManagementRouter } from './routes/examManagementRouter';
import { celebrationsRouter } from './routes/celebrationsRouter';
import { doodleEventsRouter } from './routes/doodleEventsRouter';
import { ADMIN_SESSION_COOKIE, parseAdminCookies, requireAdminAuth, verifyAdminToken } from './middleware/adminAuth';
import { createRateLimiter } from './middleware/rateLimit';

export const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1); // Respect real client IP behind Hostinger hCDN reverse proxy for rate limiting
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3031;
const HOST = '0.0.0.0';

// Body parsing middleware (preserve rawBody on Razorpay webhook for exact HMAC signature verification)
app.use(
  express.json({
    limit: '50mb',
    verify: (req: any, _res, buf) => {
      if (req.originalUrl?.startsWith('/api/payments/webhook')) {
        req.rawBody = buf;
      }
    },
  }),
);
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Security & CORS Middleware
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const CAPACITOR_ORIGINS = new Set([
  'capacitor://localhost',
  'ionic://localhost',
  'https://localhost',
  'http://localhost',
]);

app.use((req: Request, res: Response, next: NextFunction) => {
  const origin = req.headers.origin;
  const isCapacitorOrigin = Boolean(origin && CAPACITOR_ORIGINS.has(origin));
  const isProduction = process.env.NODE_ENV === 'production';
  if (allowedOrigins.length === 0) {
    if (!origin) {
      // Same-origin / server-to-server request (no ACAO reflection needed)
    } else if (!isProduction || isCapacitorOrigin || origin.startsWith('https://notutorr.com') || origin.startsWith('https://www.notutorr.com')) {
      res.header('Access-Control-Allow-Origin', origin);
      res.header('Access-Control-Allow-Credentials', 'true');
      res.header('Vary', 'Origin');
    }
  } else if (
    !origin ||
    origin.startsWith('file://') ||
    isCapacitorOrigin ||
    allowedOrigins.includes(origin)
  ) {
    if (origin) {
      res.header('Access-Control-Allow-Origin', origin);
      res.header('Access-Control-Allow-Credentials', 'true');
      res.header('Vary', 'Origin');
    }
  }
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, X-File-Name, X-Version, X-Admin-Role');
  res.header('X-Content-Type-Options', 'nosniff');
  res.header('X-Frame-Options', 'SAMEORIGIN');
  res.header('X-Permitted-Cross-Domain-Policies', 'none');
  res.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.header('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');
  res.header('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  if (isProduction) {
    res.header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    if (!req.path.startsWith('/uploads/')) {
      res.header(
        'Content-Security-Policy',
        [
          "default-src 'self'",
          "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com https://accounts.google.com https://apis.google.com",
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://accounts.google.com",
          "img-src 'self' data: blob: https:",
          "font-src 'self' data: https://fonts.gstatic.com",
          "connect-src 'self' https://api.razorpay.com https://lumberjack.razorpay.com https://accounts.google.com https://oauth2.googleapis.com https://www.googleapis.com https://notutorr.com https://www.notutorr.com wss:",
          "frame-src 'self' https://api.razorpay.com https://checkout.razorpay.com https://accounts.google.com blob: data:",
          "object-src 'none'",
          "base-uri 'self'",
          "frame-ancestors 'self'",
          'upgrade-insecure-requests',
        ].join('; ')
      );
    }
  }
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

// Protect sensitive admin GETs and all mutating API routes (except public/student routes)
const PUBLIC_MUTATION_PATHS = new Set([
  '/api/admin/login',
  '/api/student/register',
  '/api/student/login',
  '/api/student/logout',
  '/api/student/google',
  '/api/student/gmail-otp/send',
  '/api/student/gmail-otp/verify',
  '/api/student/forgot-password',
  '/api/student/change-password',
  '/api/student/profile',
  '/api/student/exam-preferences',
  '/api/website/contact',
  '/api/software-updates/feedback',
  '/api/courses/progress',
  '/api/learning-space/progress',
  '/api/learning-space/seed-if-empty',
  '/api/notebooks/sync',
  '/api/payments/create-order',
  '/api/payments/verify',
  '/api/payments/webhook',
]);
const ADMIN_ONLY_GET_PATHS = new Set([
  '/api/website/inquiries',
  '/api/aspirants/export/csv',
]);

app.use('/api', (req: Request, res: Response, next: NextFunction) => {
  const fullPath = req.baseUrl + req.path;
  if (req.method === 'GET') {
    if (
      ADMIN_ONLY_GET_PATHS.has(fullPath) ||
      fullPath === '/api/aspirants' ||
      fullPath.startsWith('/api/aspirants/') ||
      fullPath.startsWith('/api/learning-space/admin') ||
      fullPath.startsWith('/api/learning-space/cms') ||
      fullPath.startsWith('/api/notebook-system/admin') ||
      fullPath.startsWith('/api/officers-space/admin') ||
      fullPath.startsWith('/api/five-am-club/admin') ||
      fullPath.startsWith('/api/studyverse/admin') ||
      fullPath.startsWith('/api/help-desk/admin') ||
      fullPath.startsWith('/api/practice-cms/admin') ||
      fullPath.startsWith('/api/ai-tutor/admin') ||
      fullPath.startsWith('/api/focus-timer/admin') ||
      fullPath.startsWith('/api/live-tests/admin') ||
      fullPath.startsWith('/api/downloads/library/admin') ||
      fullPath.startsWith('/api/toppers/admin') ||
      fullPath.startsWith('/api/exams/admin') ||
      fullPath.startsWith('/api/user-management') ||
      fullPath.startsWith('/api/celebrations/admin') ||
      fullPath.startsWith('/api/doodle-events/admin') ||
      fullPath.startsWith('/api/agents')
    ) {
      return requireAdminAuth(req, res, next);
    }
    return next();
  }
  if (
    req.method === 'OPTIONS' ||
    PUBLIC_MUTATION_PATHS.has(fullPath) ||
    fullPath.startsWith('/api/study-plans') ||
    (fullPath.startsWith('/api/practice-cms') && !fullPath.startsWith('/api/practice-cms/admin')) ||
    (fullPath.startsWith('/api/notebook-system') && !fullPath.startsWith('/api/notebook-system/admin')) ||
    (fullPath.startsWith('/api/officers-space') && !fullPath.startsWith('/api/officers-space/admin')) ||
    (fullPath.startsWith('/api/five-am-club') && !fullPath.startsWith('/api/five-am-club/admin')) ||
    (fullPath.startsWith('/api/studyverse') && !fullPath.startsWith('/api/studyverse/admin')) ||
    fullPath.startsWith('/api/journal') ||
    fullPath.startsWith('/api/skills') ||
    fullPath.startsWith('/api/habits') ||
    fullPath === '/api/help-desk/tickets' ||
    (fullPath.startsWith('/api/ai-tutor') && !fullPath.startsWith('/api/ai-tutor/admin')) ||
    (fullPath.startsWith('/api/focus-timer') && !fullPath.startsWith('/api/focus-timer/admin')) ||
    (fullPath.startsWith('/api/live-tests') && !fullPath.startsWith('/api/live-tests/admin')) ||
    (fullPath.startsWith('/api/downloads/library/books/') && fullPath.endsWith('/progress')) ||
    fullPath.startsWith('/api/examiner') ||
    fullPath.endsWith('/track')
  ) {
    return next();
  }
  return requireAdminAuth(req, res, next);
});

// API Routes
app.use('/api/student', studentAuthRouter);
app.use('/api/courses', coursesRouter);
app.use('/api/learning-space/cms', learningSpaceCmsRouter);
app.use('/api/learning-space', learningSpaceRouter);
app.use('/api/notebooks', notebooksRouter);
app.use('/api/notebook-system', notebookSystemRouter);
app.use('/api/officers-space', officersSpaceRouter);
app.use('/api/five-am-club', fiveAmClubRouter);
app.use('/api/studyverse', studyverseRouter);
app.use('/api/doodle-events', doodleEventsRouter);
app.use('/api/journal', journalRouter);
app.use('/api/skills', skillsRouter);
app.use('/api/habits', habitsRouter);
app.use('/api/help-desk', helpDeskRouter);
app.use('/api/ai-tutor', aiTutorRouter);
app.use('/api/examiner', examinerRouter);
app.use('/api/agents', agentsRouter);
app.use('/api/practice-cms', practiceCmsRouter);
app.use('/api/focus-timer', focusTimerRouter);
app.use('/api/live-tests', liveTestsRouter);
app.use('/api/exams', examManagementRouter);
app.use('/api/user-management', userManagementRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/study-plans', studyPlansRouter);
app.use('/api/downloads', downloadsRouter);
app.use('/api/toppers', toppersRouter);
app.use('/uploads', (req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
  if (/\.(svg|html?|xhtml|js|mjs|xml)$/i.test(req.path)) {
    res.setHeader('Content-Disposition', 'attachment');
  }
  next();
}, express.static(path.resolve(process.cwd(), 'data', 'uploads')));
app.use('/api/home', homeRouter);
app.use('/api/aspirants', aspirantsRouter);
app.use('/api/current-affairs', currentAffairsRouter);
app.use('/api/pyqs', pyqsRouter);
app.use('/api/test-series', testSeriesRouter);
app.use('/api/celebrations', celebrationsRouter);
app.use('/api/software-updates', softwareUpdatesRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api', websiteRouter);

// Website Status Enforcement Middleware (LIVE | COMING SOON | MAINTENANCE)
const ASSET_EXT_REGEX = /\.(js|mjs|cjs|css|png|jpe?g|gif|svg|ico|webp|woff2?|ttf|eot|json|map|txt|xml|pdf)$/i;

app.use((req: Request, res: Response, next: NextFunction) => {
  const configuredStatus = (db.get() as any)?.websiteConfig?.websiteStatus;
  const fallbackEnvComingSoon = String(process.env.COMING_SOON || '').toLowerCase() === 'true';
  const websiteStatus: 'live' | 'coming_soon' | 'maintenance' =
    configuredStatus === 'coming_soon' || configuredStatus === 'maintenance' || configuredStatus === 'live'
      ? configuredStatus
      : fallbackEnvComingSoon
        ? 'coming_soon'
        : 'live';

  if (websiteStatus === 'live') {
    return next();
  }

  // Always allow API routes, Admin Panel (/admin), static assets, and uploaded files
  if (
    req.path.startsWith('/api') ||
    req.path === '/admin' ||
    req.path.startsWith('/admin/') ||
    req.path.startsWith('/assets/') ||
    req.path.startsWith('/uploads/') ||
    ASSET_EXT_REGEX.test(req.path)
  ) {
    return next();
  }

  // Allow authenticated administrators (verified via HttpOnly signed admin session cookie) to preview the live website
  const cookies = parseAdminCookies(req.headers.cookie);
  const adminToken = cookies[ADMIN_SESSION_COOKIE];
  if (adminToken && verifyAdminToken(adminToken)) {
    return next();
  }

  // Restrict all public routes (including direct internal URLs) with appropriate HTTP 503 + noindex headers
  const targetHtmlName = websiteStatus === 'maintenance' ? 'maintenance.html' : 'coming-soon.html';
  const distFile = path.resolve(process.cwd(), 'dist', targetHtmlName);
  const publicFile = path.resolve(process.cwd(), 'public', targetHtmlName);
  const targetFile = fs.existsSync(distFile) ? distFile : publicFile;

  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.setHeader('Retry-After', '3600');

  if (fs.existsSync(targetFile)) {
    return res.status(503).sendFile(targetFile);
  }

  return res.status(503).send(
    websiteStatus === 'maintenance'
      ? 'Notutorr is undergoing scheduled maintenance. We will be back shortly.'
      : 'Something Extraordinary Is Coming. We are building a better learning experience for aspirants.'
  );
});

// Serve frontend static assets in production if dist directory exists
const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  // Support nested SPA routes (e.g. /download/windows) when Vite builds with relative base './'
  app.use((req: Request, res: Response, next: NextFunction) => {
    const assetsIdx = req.path.indexOf('/assets/');
    if (assetsIdx > 0) {
      const assetRelPath = req.path.slice(assetsIdx + 1);
      const targetFile = path.join(distDir, assetRelPath);
      if (fs.existsSync(targetFile) && fs.statSync(targetFile).isFile()) {
        return res.sendFile(targetFile);
      }
    }
    next();
  });

  app.use(express.static(distDir, {
    setHeaders: (res, filePath) => {
      if (path.basename(filePath).toLowerCase() === 'index.html') {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      }
    },
  }));

  // SPA fallback for non-API routes
  app.get('*', (req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    const indexPath = path.join(distDir, 'index.html');
    if (fs.existsSync(indexPath)) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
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

    // Start Daily CA Automation Scheduler (Draft-Only — never auto-publishes)
    startCaDailyScheduler();
  } catch (err: any) {
    if (err.code === 'EADDRINUSE') {
      console.warn(`[Notutorr Server] Port ${PORT} already active.`);
    } else {
      console.error('[Notutorr Server] Failed to listen:', err);
    }
  }
}
