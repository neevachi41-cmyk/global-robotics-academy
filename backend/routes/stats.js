const express = require('express');
const router = express.Router();
const Stat = require('../models/Stat');
const DEFAULT_STATS = require('../data/defaultStats');

let seedPromise = null;

/**
 * Seed default stat boxes once when the collection is empty.
 */
async function ensureDefaultStats() {
  const count = await Stat.countDocuments();
  if (count > 0) return;

  if (!seedPromise) {
    seedPromise = Stat.insertMany(DEFAULT_STATS).finally(() => {
      seedPromise = null;
    });
  }
  await seedPromise;
}

// Get active stat boxes (public)
router.get('/', async (req, res) => {
  try {
    await ensureDefaultStats();
    const stats = await Stat.find({ isActive: true }).sort({ order: 1, createdAt: 1 });
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stats', error: error.message });
  }
});

// Get all stat boxes including inactive (admin)
router.get('/admin', async (req, res) => {
  try {
    await ensureDefaultStats();
    const stats = await Stat.find().sort({ order: 1, createdAt: 1 });
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stats', error: error.message });
  }
});

// Get single stat box
router.get('/:id', async (req, res) => {
  try {
    const stat = await Stat.findById(req.params.id);
    if (!stat) {
      return res.status(404).json({ message: 'Stat box not found' });
    }
    res.json(stat);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stat box', error: error.message });
  }
});

// Create stat box (admin)
router.post('/', async (req, res) => {
  try {
    const stat = new Stat(req.body);
    await stat.save();
    res.status(201).json(stat);
  } catch (error) {
    res.status(400).json({ message: 'Error creating stat box', error: error.message });
  }
});

// Update stat box (admin)
router.put('/:id', async (req, res) => {
  try {
    const stat = await Stat.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    if (!stat) {
      return res.status(404).json({ message: 'Stat box not found' });
    }
    res.json(stat);
  } catch (error) {
    res.status(400).json({ message: 'Error updating stat box', error: error.message });
  }
});

// Delete stat box (admin)
router.delete('/:id', async (req, res) => {
  try {
    const stat = await Stat.findByIdAndUpdate(
      req.params.id,
      { isActive: false, updatedAt: Date.now() },
      { new: true }
    );
    if (!stat) {
      return res.status(404).json({ message: 'Stat box not found' });
    }
    res.json({ message: 'Stat box deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting stat box', error: error.message });
  }
});

module.exports = router;
