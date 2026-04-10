import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import winston from 'winston';
import path from 'path';
import { fileURLToPath } from 'url';

// Routes
import authRoutes from './routes/auth.js';
import videoRoutes from './routes/video.js';
import voiceRoutes from './routes/voice.js';
import immigrationRoutes from './routes/immigration.js';
import clientRoutes from './routes/clients.js';
import calendarRoutes from './routes/calendar-booking.js';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "blob:"],
      connectSrc: ["'self'", "https:"],
    },
  },
}));

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false
});
app.use(limiter);

// Body parsing
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Request logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('user-agent')
  });
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    service: 'VisaPrep.ai Immigration Assistant',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    service: 'VisaPrep.ai Immigration Assistant',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/video', videoRoutes);
app.use('/api/voice', voiceRoutes);
app.use('/api/immigration', immigrationRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/calendar', calendarRoutes);

// Serve static files from client dist in production
if (process.env.NODE_ENV === 'production') {
  // Check multiple possible paths
  const possiblePaths = [
    path.join(__dirname, '../client/dist'),      // Local dev
    path.join(__dirname, 'dist/public'),          // Railway build
    path.join(__dirname, '../dist/public'),       // Alternative Railway
    path.join(__dirname, 'public'),               // Simple public folder
    '/app/client/dist',                           // Docker/Railway absolute
  ];
  
  let publicPath = null;
  for (const p of possiblePaths) {
    if (require('fs').existsSync(p)) {
      publicPath = p;
      logger.info(`Serving static files from: ${p}`);
      break;
    }
  }
  
  if (publicPath) {
    app.use(express.static(publicPath));
    
    // Serve index.html for all non-API routes (SPA support)
    app.get('*', (req, res) => {
      if (!req.path.startsWith('/api/') && !req.path.startsWith('/health')) {
        res.sendFile(path.join(publicPath, 'index.html'));
      }
    });
  } else {
    logger.warn('No static files found. Checked paths: ' + possiblePaths.join(', '));
  }
}

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error('Unhandled error', { error: err.message, stack: err.stack });
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
  logger.info(`🚀 VisaPrep.ai server running on port ${PORT}`);
});

export default app;
