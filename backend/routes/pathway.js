const express = require('express');
const router = express.Router();
const Pathway = require('../models/Pathway');
const DEFAULT_PATHWAY_STEPS = require('../data/defaultPathway');

let seedPromise = null;

/**
 * Seed default pathway boxes once when the collection is empty.
 */
async function ensureDefaultPathwaySteps() {
  const count = await Pathway.countDocuments();
  if (count > 0) return;

  if (!seedPromise) {
    seedPromise = Pathway.insertMany(DEFAULT_PATHWAY_STEPS).finally(() => {
      seedPromise = null;
    });
  }
  await seedPromise;
}

// Get active pathway boxes (public)
router.get('/', async (req, res) => {
  try {
    await ensureDefaultPathwaySteps();
    const steps = await Pathway.find({ isActive: true }).sort({ order: 1, createdAt: 1 });
    res.json(steps);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching pathway boxes', error: error.message });
  }
});

// Get all pathway boxes including inactive (admin)
router.get('/admin', async (req, res) => {
  try {
    await ensureDefaultPathwaySteps();
    const steps = await Pathway.find().sort({ order: 1, createdAt: 1 });
    res.json(steps);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching pathway boxes', error: error.message });
  }
});

// Get single pathway box
router.get('/:id', async (req, res) => {
  try {
    const step = await Pathway.findById(req.params.id);
    if (!step) {
      return res.status(404).json({ message: 'Pathway box not found' });
    }
    res.json(step);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching pathway box', error: error.message });
  }
});

// Create pathway box (admin)
router.post('/', async (req, res) => {
  try {
    const step = new Pathway(req.body);
    await step.save();
    res.status(201).json(step);
  } catch (error) {
    res.status(400).json({ message: 'Error creating pathway box', error: error.message });
  }
});

// Update pathway box (admin)
router.put('/:id', async (req, res) => {
  try {
    const step = await Pathway.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    if (!step) {
      return res.status(404).json({ message: 'Pathway box not found' });
    }
    res.json(step);
  } catch (error) {
    res.status(400).json({ message: 'Error updating pathway box', error: error.message });
  }
});

// Delete pathway box (admin)
router.delete('/:id', async (req, res) => {
  try {
    const step = await Pathway.findByIdAndUpdate(
      req.params.id,
      { isActive: false, updatedAt: Date.now() },
      { new: true }
    );
    if (!step) {
      return res.status(404).json({ message: 'Pathway box not found' });
    }
    res.json({ message: 'Pathway box deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting pathway box', error: error.message });
  }
});

module.exports = router;
