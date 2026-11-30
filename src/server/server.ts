import http from 'http';
import path from 'path';
import fs from 'fs';
import express, { Request, Response, NextFunction } from 'express';
import { homeRouter } from './routes/homeRouter';
import { aspirantsRouter } from './routes/aspirantsRouter';
import { currentAffairsRouter } from './routes/currentAffairsRouter';
import { pyqsRouter } from './routes/pyqsRouter';
import { testSeriesRouter } from './routes/testSeriesRouter';
import { softwareUpdatesRouter } from './routes/softwareUpdatesRouter';
import { notificationsRouter } from './routes/notificationsRouter';
import { websiteRouter } from './routes/websiteRouter';

export const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3031;
const HOST = '0.0.0.0';

// Body parsing middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// CORS Middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, X-File-Name, X-Version');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'online',
    software: 'Notutorr Study Space API Backend',
    version: 'v2.5.0',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
  });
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
    httpServer.listen(PORT, HOST, () => {
      console.log(`\n==================================================`);
      console.log(`🚀 Notutorr Backend & Web Server Live!`);
      console.log(`📡 URL: http://${HOST}:${PORT}`);
      console.log(`🩺 Health: http://${HOST}:${PORT}/api/health`);
      console.log(`📁 Database: data/notutorr_database.json`);
      console.log(`==================================================\n`);
    });
  } catch (err: any) {
    if (err.code === 'EADDRINUSE') {
      console.warn(`[Notutorr Server] Port ${PORT} already active.`);
    } else {
      console.error('[Notutorr Server] Failed to listen:', err);
    }
  }
}
