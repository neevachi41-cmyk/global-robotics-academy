const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);
app.use(cors(allowedOrigins.length > 0 ? { origin: allowedOrigins } : undefined));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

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

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Global Robotics Academy API is running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});