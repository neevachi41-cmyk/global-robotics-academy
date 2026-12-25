const express = require('express');
const router = express.Router();
const ErrorLog = require('../models/ErrorLog');
const { requireAuth } = require('../middleware/auth');

async function recordError({ source = 'frontend', severity = 'error', message, stack = '', url = '', userAgent = '' }) {
  const cleanMessage = String(message || 'Unknown error').slice(0, 500);
  const cleanStack = String(stack || '').slice(0, 4000);

  const existing = await ErrorLog.findOne({
    source,
    message: cleanMessage,
    status: 'open',
  });

  if (existing) {
    existing.count += 1;
    existing.lastOccurredAt = new Date();
    if (url) existing.url = url;
    if (cleanStack && !existing.stack) existing.stack = cleanStack;
    await existing.save();
    return existing;
  }

  return ErrorLog.create({
    source,
    severity,
    message: cleanMessage,
    stack: cleanStack,
    url: String(url || '').slice(0, 500),
    userAgent: String(userAgent || '').slice(0, 300),
  });
}

// Public endpoint so frontend ErrorBoundary / window.onerror reports crashes automatically
router.post('/report', async (req, res) => {
  try {
    const { message, stack, url, severity } = req.body || {};
    if (!message) {
      return res.status(400).json({ message: 'Error message is required' });
    }
    const log = await recordError({
      source: 'frontend',
      severity: severity || 'error',
      message,
      stack,
      url,
      userAgent: req.headers['user-agent'] || '',
    });
    return res.status(201).json({ id: log._id, count: log.count });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to record error', error: error.message });
  }
});

// Admin-only: list all tracked errors
router.get('/', requireAuth, async (req, res) => {
  try {
    const logs = await ErrorLog.find().sort({ status: 1, lastOccurredAt: -1 }).limit(100);
    return res.json(logs);
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching error logs', error: error.message });
  }
});

// Admin-only: mark an error resolved
router.put('/:id/resolve', requireAuth, async (req, res) => {
  try {
    const log = await ErrorLog.findByIdAndUpdate(
      req.params.id,
      { status: 'resolved' },
      { new: true }
    );
    if (!log) return res.status(404).json({ message: 'Error log not found' });
    return res.json(log);
  } catch (error) {
    return res.status(400).json({ message: 'Failed to resolve error', error: error.message });
  }
});

// Admin-only: clear all resolved errors
router.delete('/resolved/all', requireAuth, async (req, res) => {
  try {
    await ErrorLog.deleteMany({ status: 'resolved' });
    return res.json({ message: 'Resolved error logs cleared' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to clear resolved logs', error: error.message });
  }
});

// Admin-only: delete single error log
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    await ErrorLog.findByIdAndDelete(req.params.id);
    return res.json({ message: 'Error log deleted' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete error log', error: error.message });
  }
});

module.exports = router;
module.exports.recordError = recordError;
