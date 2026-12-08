const express = require('express');
const router = express.Router();
const Testimonial = require('../models/Testimonial');
const SeedMeta = require('../models/SeedMeta');
const DEFAULT_TESTIMONIALS = require('../data/defaultTestimonials');

const SEED_KEY = 'testimonials_v1';
let seedPromise = null;

async function ensureDefaultTestimonials() {
  const existingMeta = await SeedMeta.findOne({ key: SEED_KEY });
  if (existingMeta) return;

  if (!seedPromise) {
    seedPromise = (async () => {
      const count = await Testimonial.countDocuments();
      if (count === 0) {
        await Testimonial.insertMany(DEFAULT_TESTIMONIALS);
      }
      await SeedMeta.updateOne(
        { key: SEED_KEY },
        { $setOnInsert: { key: SEED_KEY, initializedAt: new Date() } },
        { upsert: true }
      );
    })().finally(() => {
      seedPromise = null;
    });
  }
  await seedPromise;
}

router.get('/', async (req, res) => {
  try {
    await ensureDefaultTestimonials();
    const items = await Testimonial.find({ isActive: true }).sort({ order: 1, createdAt: 1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching testimonials', error: error.message });
  }
});

router.get('/admin', async (req, res) => {
  try {
    await ensureDefaultTestimonials();
    const items = await Testimonial.find().sort({ order: 1, createdAt: 1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching testimonials', error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const item = new Testimonial(req.body);
    await item.save();
    res.status(201).json(item);
  } catch (error) {
    res.status(400).json({ message: 'Error creating testimonial', error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const item = await Testimonial.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    if (!item) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }
    res.json(item);
  } catch (error) {
    res.status(400).json({ message: 'Error updating testimonial', error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const item = await Testimonial.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }
    res.json({ message: 'Testimonial deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting testimonial', error: error.message });
  }
});

module.exports = router;
