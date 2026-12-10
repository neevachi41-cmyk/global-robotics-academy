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

function buildTestimonialPayload(body = {}, isUpdate = false) {
  const payload = {};
  if (!isUpdate || body.name !== undefined) {
    payload.name = typeof body.name === 'string' ? body.name.trim() : '';
  }
  if (!isUpdate || body.role !== undefined) {
    payload.role = typeof body.role === 'string' ? body.role.trim() : '';
  }
  if (!isUpdate || body.quote !== undefined) {
    payload.quote = typeof body.quote === 'string' ? body.quote.trim() : '';
  }
  if (!isUpdate || body.imageUrl !== undefined) {
    payload.imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';
  }
  if (!isUpdate || body.videoUrl !== undefined) {
    payload.videoUrl = typeof body.videoUrl === 'string' ? body.videoUrl.trim() : '';
  }
  if (!isUpdate || body.order !== undefined) {
    payload.order = Number(body.order) || 0;
  }
  if (!isUpdate || body.isActive !== undefined) {
    payload.isActive = body.isActive !== false;
  }
  return payload;
}

router.post('/', async (req, res) => {
  try {
    const payload = buildTestimonialPayload(req.body, false);
    if (!payload.name) {
      return res.status(400).json({ message: 'Reviewer name is required' });
    }
    if (!payload.quote && !payload.videoUrl) {
      return res.status(400).json({ message: 'Please provide a written quote or a review video' });
    }
    const item = new Testimonial(payload);
    await item.save();
    res.status(201).json(item);
  } catch (error) {
    res.status(400).json({ message: 'Error creating testimonial', error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const existing = await Testimonial.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }

    const updates = buildTestimonialPayload(req.body, true);
    const mergedQuote = updates.quote !== undefined ? updates.quote : existing.quote;
    const mergedVideo = updates.videoUrl !== undefined ? updates.videoUrl : existing.videoUrl;
    if (!mergedQuote && !mergedVideo) {
      return res.status(400).json({ message: 'Please provide a written quote or a review video' });
    }

    const item = await Testimonial.findByIdAndUpdate(
      req.params.id,
      { ...updates, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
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
