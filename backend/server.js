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

const corsOptions = {
  origin(origin, callback) {
    // Allow server-to-server / curl / healthchecks or when CORS_ORIGIN is not restricted
    if (!origin || allowedOrigins.length === 0) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    // Allow all Vercel deployments (production & previews) and local dev servers
    if (/^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)) {
      return callback(null, true);
    }
    if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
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
    !req.path.startsWith('/api/users') &&
    !req.path.startsWith('/api/contact') &&
    !req.path.startsWith('/api/errors') &&
    !req.path.startsWith('/api/health')
  ) {
    res.setHeader('Cache-Control', 'public, max-age=30, s-maxage=60, stale-while-revalidate=120');
  }
  next();
});

// MongoDB Connection (falls back to in-memory MongoDB in local dev if localhost:27017 is unavailable)
let lastDbHint = '';

function classifyDbError(err, uri) {
  if (!uri) return 'MONGODB_URI environment variable is not set.';
  if (uri.includes('<db_password>') || uri.includes('<password>')) {
    return 'MONGODB_URI still contains placeholder <db_password>. Replace it with your real Atlas password.';
  }
  const msg = String(err?.message || err || '');
  if (/auth|bad auth|Authentication failed/i.test(msg)) {
    return 'MongoDB authentication failed — check your Atlas username/password (and URL-encode special characters like @ as %40).';
  }
  if (/ENOTFOUND|querySrv/i.test(msg)) {
    return 'Invalid MongoDB Atlas hostname in MONGODB_URI.';
  }
  if (/ServerSelectionError|timed out|whitelist|ECONNREFUSED/i.test(msg)) {
    return 'Could not reach MongoDB Atlas — check Network Access in Atlas and allow 0.0.0.0/0.';
  }
  return msg.slice(0, 180);
}

async function connectDatabase() {
  const rawUri = (process.env.MONGODB_URI || '').trim();
  const targetUri = rawUri || 'mongodb://localhost:27017/robotics-academy';

  if (process.env.NODE_ENV === 'production' && (!rawUri || rawUri.includes('<db_password>'))) {
    lastDbHint = classifyDbError(null, rawUri);
    console.error('MongoDB configuration issue:', lastDbHint);
    return;
  }

  try {
    await mongoose.connect(targetUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: rawUri ? 10000 : 2500,
    });
    lastDbHint = '';
    console.log('MongoDB connected successfully');
  } catch (err) {
    if (!rawUri && process.env.NODE_ENV !== 'production') {
      try {
        const { MongoMemoryServer } = require('mongodb-memory-server');
        const memServer = await MongoMemoryServer.create();
        await mongoose.connect(memServer.getUri(), {
          useNewUrlParser: true,
          useUnifiedTopology: true,
        });
        lastDbHint = '';
        console.log('Local MongoDB not found — connected to in-memory MongoDB for local testing');
        return;
      } catch (memErr) {
        console.error('MongoDB memory fallback error:', memErr);
      }
    }
    lastDbHint = classifyDbError(err, rawUri);
    console.error('MongoDB connection error:', err.message || err);
    // Retry periodically so recovering Atlas network access connects without manual restart
    setTimeout(() => {
      if (mongoose.connection.readyState === 0) {
        connectDatabase();
      }
    }, 15000);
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
app.use('/api/users', require('./routes/users'));
app.use('/api/errors', errorsRoute);

// Health Checks (liveness + readiness for Railway / orchestrator auto-restart)
const DB_STATES = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };

app.get(['/api/health/live', '/api/health'], (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(200).json({
    status: dbReady ? 'OK' : 'DEGRADED',
    message: dbReady ? 'Global Robotics Academy API is healthy' : 'API alive; database connecting or disconnected',
    dbState: DB_STATES[mongoose.connection.readyState] || 'unknown',
    hasMongoUri: Boolean((process.env.MONGODB_URI || '').trim()),
    ...(!dbReady && lastDbHint ? { dbHint: lastDbHint } : {}),
    uptimeSeconds: Math.round(process.uptime()),
    memoryMb: Math.round(process.memoryUsage().rss / (1024 * 1024)),
    env: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/health/ready', (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  const payload = {
    status: dbReady ? 'OK' : 'DEGRADED',
    message: dbReady ? 'Global Robotics Academy API is healthy' : 'Database disconnected',
    dbState: DB_STATES[mongoose.connection.readyState] || 'unknown',
    hasMongoUri: Boolean((process.env.MONGODB_URI || '').trim()),
    ...(!dbReady && lastDbHint ? { dbHint: lastDbHint } : {}),
    uptimeSeconds: Math.round(process.uptime()),
    memoryMb: Math.round(process.memoryUsage().rss / (1024 * 1024)),
    env: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  };
  res.status(dbReady ? 200 : 503).json(payload);
});

// Global Express Error Tracking Middleware (handles malformed JSON 400s cleanly without polluting 5xx error logs)
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      message: 'Invalid JSON request body. Ensure property names and string values use double quotes.',
    });
  }

  const statusCode = err.status || err.statusCode || 500;
  if (statusCode >= 500) {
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
  }

  return res.status(statusCode).json({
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
