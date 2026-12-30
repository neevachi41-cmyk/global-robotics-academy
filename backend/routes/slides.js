const express = require('express');
const router = express.Router();
const Slide = require('../models/Slide');
const DEFAULT_SLIDES = require('../data/defaultSlides');

let seedPromise = null;

/**
 * Seed default slideshow images once when the collection is empty.
 */
async function ensureDefaultSlides() {
  // Remove legacy wireframe robot_image_*.webp slides if present in DB
  await Slide.deleteMany({ imageUrl: { $regex: /^\/?robot_image_\d+\.webp$/i } });

  const count = await Slide.countDocuments();
  if (count > 0) return;

  if (!seedPromise) {
    seedPromise = Slide.insertMany(DEFAULT_SLIDES).finally(() => {
      seedPromise = null;
    });
  }
  await seedPromise;
}

// Get active slides (optionally filtered by ?section=hero|momentum)
router.get('/', async (req, res) => {
  try {
    await ensureDefaultSlides();
    const filter = { isActive: true };
    if (req.query.section) {
      filter.section = req.query.section;
    }
    const slides = await Slide.find(filter).sort({ section: 1, order: 1, createdAt: 1 });
    res.json(slides);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching slides', error: error.message });
  }
});

// Get all slides including inactive (admin)
router.get('/admin', async (req, res) => {
  try {
    await ensureDefaultSlides();
    const filter = {};
    if (req.query.section) {
      filter.section = req.query.section;
    }
    const slides = await Slide.find(filter).sort({ section: 1, order: 1, createdAt: 1 });
    res.json(slides);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching slides', error: error.message });
  }
});

// Get single slide
router.get('/:id', async (req, res) => {
  try {
    const slide = await Slide.findById(req.params.id);
    if (!slide) {
      return res.status(404).json({ message: 'Slide not found' });
    }
    res.json(slide);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching slide', error: error.message });
  }
});

// Create slide (admin)
router.post('/', async (req, res) => {
  try {
    const slide = new Slide(req.body);
    await slide.save();
    res.status(201).json(slide);
  } catch (error) {
    res.status(400).json({ message: 'Error creating slide', error: error.message });
  }
});

// Update slide (admin)
router.put('/:id', async (req, res) => {
  try {
    const slide = await Slide.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    if (!slide) {
      return res.status(404).json({ message: 'Slide not found' });
    }
    res.json(slide);
  } catch (error) {
    res.status(400).json({ message: 'Error updating slide', error: error.message });
  }
});

// Delete slide (admin)
router.delete('/:id', async (req, res) => {
  try {
    const slide = await Slide.findByIdAndUpdate(
      req.params.id,
      { isActive: false, updatedAt: Date.now() },
      { new: true }
    );
    if (!slide) {
      return res.status(404).json({ message: 'Slide not found' });
    }
    res.json({ message: 'Slide deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting slide', error: error.message });
  }
});

module.exports = router;
