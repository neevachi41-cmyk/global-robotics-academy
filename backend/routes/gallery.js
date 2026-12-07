const express = require('express');
const router = express.Router();
const Gallery = require('../models/Gallery');
const SeedMeta = require('../models/SeedMeta');
const DEFAULT_GALLERY = require('../data/defaultGallery');

let seedPromise = null;

/**
 * Seed default gallery items once (including upgrading initial 3-box collections to 6 boxes)
 * so subsequent admin additions and deletions persist.
 */
async function ensureDefaultGallery() {
  const existingMeta = await SeedMeta.findOne({ key: 'gallery_v2_6_boxes' });
  if (existingMeta) return;

  if (!seedPromise) {
    seedPromise = (async () => {
      const existingItems = await Gallery.find({}, 'title');
      if (existingItems.length === 0) {
        await Gallery.insertMany(DEFAULT_GALLERY);
      } else if (existingItems.length <= 3) {
        const existingTitles = new Set(
          existingItems.map((item) => String(item.title || '').trim().toLowerCase())
        );
        const missingDefaults = DEFAULT_GALLERY.slice(3).filter(
          (item) => !existingTitles.has(item.title.trim().toLowerCase())
        );
        if (missingDefaults.length > 0) {
          await Gallery.insertMany(missingDefaults);
        }
      }

      await SeedMeta.updateOne(
        { key: 'gallery_v2_6_boxes' },
        { $setOnInsert: { key: 'gallery_v2_6_boxes', initializedAt: new Date() } },
        { upsert: true }
      );
    })().finally(() => {
      seedPromise = null;
    });
  }
  await seedPromise;
}

// Get active gallery items
router.get('/', async (req, res) => {
  try {
    await ensureDefaultGallery();
    const gallery = await Gallery.find({ isActive: true }).sort({ order: 1, createdAt: 1 });
    res.json(gallery);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching gallery items', error: error.message });
  }
});

// Get all gallery items including inactive (admin)
router.get('/admin', async (req, res) => {
  try {
    await ensureDefaultGallery();
    const gallery = await Gallery.find().sort({ order: 1, createdAt: 1 });
    res.json(gallery);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching gallery items', error: error.message });
  }
});

// Get single gallery item
router.get('/:id', async (req, res) => {
  try {
    const item = await Gallery.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Gallery item not found' });
    }
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching gallery item', error: error.message });
  }
});

// Create gallery item (admin only)
router.post('/', async (req, res) => {
  try {
    const item = new Gallery(req.body);
    await item.save();
    res.status(201).json(item);
  } catch (error) {
    res.status(400).json({ message: 'Error creating gallery item', error: error.message });
  }
});

// Update gallery item (admin only)
router.put('/:id', async (req, res) => {
  try {
    const item = await Gallery.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    if (!item) {
      return res.status(404).json({ message: 'Gallery item not found' });
    }
    res.json(item);
  } catch (error) {
    res.status(400).json({ message: 'Error updating gallery item', error: error.message });
  }
});

// Delete gallery item permanently (admin only)
router.delete('/:id', async (req, res) => {
  try {
    const item = await Gallery.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Gallery item not found' });
    }
    res.json({ message: 'Gallery item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting gallery item', error: error.message });
  }
});

module.exports = router;
