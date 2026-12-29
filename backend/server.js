const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const errorsRoute = require('./routes/errors');

const app = express();

// Middleware — supports exact origins, *.vercel.app previews, or empty CORS_ORIGIN (allow all)
const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow server-to-server / curl / healthchecks or when CORS_ORIGIN is not restricted
      if (!origin || allowedOrigins.length === 0) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      // Allow Vercel preview & branch URLs for this project
      if (/^https:\/\/global-robotics-academy[a-z0-9-]*\.vercel\.app$/i.test(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Security & CDN edge-caching headers for public GET requests
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  if (
    req.method === 'GET' &&
    req.path.startsWith('/api/') &&
    !req.path.includes('/admin') &&
    !req.path.startsWith('/api/contact') &&
    !req.path.startsWith('/api/errors') &&
    !req.path.startsWith('/api/health')
  ) {
    res.setHeader('Cache-Control', 'public, max-age=30, s-maxage=60, stale-while-revalidate=120');
  }
  next();
});

// MongoDB Connection (falls back to in-memory MongoDB in local dev if localhost:27017 is unavailable)
async function connectDatabase() {
  const targetUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/robotics-academy';
  try {
    await mongoose.connect(targetUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: process.env.MONGODB_URI ? 10000 : 2500,
    });
    console.log('MongoDB connected successfully');
  } catch (err) {
    if (!process.env.MONGODB_URI && process.env.NODE_ENV !== 'production') {
      try {
        const { MongoMemoryServer } = require('mongodb-memory-server');
        const memServer = await MongoMemoryServer.create();
        await mongoose.connect(memServer.getUri(), {
          useNewUrlParser: true,
          useUnifiedTopology: true,
        });
        console.log('Local MongoDB not found — connected to in-memory MongoDB for local testing');
        return;
      } catch (memErr) {
        console.error('MongoDB memory fallback error:', memErr);
      }
    }
    console.error('MongoDB connection error:', err);
  }
}

connectDatabase();

// Root status route so opening the base URL shows a friendly status instead of "Cannot GET /"
app.get('/', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Global Robotics Academy API is running',
    health: '/api/health',
  });
});

// Routes
app.use('/api/competitions', require('./routes/competitions'));
app.use('/api/programs', require('./routes/programs'));
app.use('/api/services', require('./routes/services'));
app.use('/api/pathway', require('./routes/pathway'));
app.use('/api/stats', require('./routes/stats'));
app.use('/api/slides', require('./routes/slides'));
app.use('/api/teams', require('./routes/teams'));
app.use('/api/gallery', require('./routes/gallery'));
app.use('/api/testimonials', require('./routes/testimonials'));
app.use('/api/staff', require('./routes/staff'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/contact', require('./routes/contact'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/errors', errorsRoute);

// Health Checks (liveness + readiness for Railway / orchestrator auto-restart)
const DB_STATES = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };

app.get('/api/health/live', (req, res) => {
  res.status(200).json({ status: 'ALIVE', uptimeSeconds: Math.round(process.uptime()) });
});

app.get(['/api/health', '/api/health/ready'], (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  const payload = {
    status: dbReady ? 'OK' : 'DEGRADED',
    message: dbReady ? 'Global Robotics Academy API is healthy' : 'Database disconnected',
    dbState: DB_STATES[mongoose.connection.readyState] || 'unknown',
    uptimeSeconds: Math.round(process.uptime()),
    memoryMb: Math.round(process.memoryUsage().rss / (1024 * 1024)),
    env: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  };
  res.status(dbReady ? 200 : 503).json(payload);
});

// Global Express Error Tracking Middleware
app.use((err, req, res, next) => {
  console.error('Unhandled backend error:', err);
  if (mongoose.connection.readyState === 1 && errorsRoute.recordError) {
    errorsRoute
      .recordError({
        source: 'backend',
        severity: 'error',
        message: err.message || 'Unhandled server error',
        stack: err.stack || '',
        url: `${req.method} ${req.originalUrl}`,
        userAgent: req.headers['user-agent'] || '',
      })
      .catch(() => {});
  }
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
  });
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Promise Rejection:', reason);
  if (mongoose.connection.readyState === 1 && errorsRoute.recordError) {
    errorsRoute
      .recordError({
        source: 'backend',
        severity: 'fatal',
        message: reason?.message || String(reason),
        stack: reason?.stack || '',
        url: 'process:unhandledRejection',
      })
      .catch(() => {});
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
