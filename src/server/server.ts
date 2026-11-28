import express, { Request, Response, NextFunction } from 'express';
import { homeRouter } from './routes/homeRouter';
import { aspirantsRouter } from './routes/aspirantsRouter';
import { currentAffairsRouter } from './routes/currentAffairsRouter';
import { pyqsRouter } from './routes/pyqsRouter';
import { testSeriesRouter } from './routes/testSeriesRouter';
import { softwareUpdatesRouter } from './routes/softwareUpdatesRouter';
import { notificationsRouter } from './routes/notificationsRouter';

export const app = express();
const PORT = process.env.PORT || 3031;

// Body parsing middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// CORS Middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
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

// 404 handler for API routes
app.use('/api/*', (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `API endpoint ${req.method} ${req.baseUrl} not found`,
  });
});

// Start Server if run directly
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`\n==================================================`);
    console.log(`🚀 Notutorr Backend API Server Live!`);
    console.log(`📡 URL: http://localhost:${PORT}/api/health`);
    console.log(`📁 Database: data/notutorr_database.json`);
    console.log(`==================================================\n`);
  });
}
