const express = require('express');
const router = express.Router();
const Gallery = require('../models/Gallery');
const SeedMeta = require('../models/SeedMeta');
const DEFAULT_GALLERY = require('../data/defaultGallery');

let seedPromise = null;

const SEED_KEY = 'gallery_v4_real_photos';

/**
 * Seed the 30 default Impact/Gallery boxes once (6 boxes per category across 5 categories)
 * and upgrade previous default placeholder images to the new real gallery photos.
 */
async function ensureDefaultGallery() {
  const existingMeta = await SeedMeta.findOne({ key: SEED_KEY });
  if (existingMeta) return;

  if (!seedPromise) {
    seedPromise = (async () => {
      const existingItems = await Gallery.find().sort({ order: 1, createdAt: 1 });
      if (existingItems.length === 0) {
        await Gallery.insertMany(DEFAULT_GALLERY);
      } else {
        const byTitle = new Map(
          existingItems.map((item) => [String(item.title || '').trim().toUpperCase(), item])
        );

        const toInsert = [];
        for (const def of DEFAULT_GALLERY) {
          const match = byTitle.get(def.title.toUpperCase());
          if (match) {
            const hasCustomUpload =
              match.imageUrl && match.imageUrl.startsWith('data:image/');
            await Gallery.updateOne(
              { _id: match._id },
              {
                $set: {
                  category: def.category,
                  order: def.order,
                  description: def.description,
                  imageUrl: hasCustomUpload ? match.imageUrl : def.imageUrl,
                  updatedAt: Date.now(),
                },
              }
            );
          } else if (existingItems.length <= 30) {
            toInsert.push(def);
          }
        }

        if (toInsert.length > 0) {
          await Gallery.insertMany(toInsert);
        }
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
