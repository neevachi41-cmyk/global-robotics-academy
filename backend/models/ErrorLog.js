const mongoose = require('mongoose');

const errorLogSchema = new mongoose.Schema({
  source: {
    type: String,
    enum: ['frontend', 'backend'],
    default: 'frontend',
  },
  severity: {
    type: String,
    enum: ['error', 'warning', 'fatal'],
    default: 'error',
  },
  message: {
    type: String,
    required: true,
    trim: true,
  },
  stack: {
    type: String,
    default: '',
  },
  url: {
    type: String,
    default: '',
  },
  userAgent: {
    type: String,
    default: '',
  },
  count: {
    type: Number,
    default: 1,
  },
  status: {
    type: String,
    enum: ['open', 'resolved'],
    default: 'open',
  },
  lastOccurredAt: {
    type: Date,
    default: Date.now,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('ErrorLog', errorLogSchema);
