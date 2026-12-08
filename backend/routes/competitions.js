const express = require('express');
const router = express.Router();
const Competition = require('../models/Competition');
const SeedMeta = require('../models/SeedMeta');
const DEFAULT_COMPETITIONS = require('../data/defaultCompetitions');

const SEED_KEY = 'competitions_v2_4cards';
let seedPromise = null;

/**
 * Ensure the featured competition cards (Technoxian, WRO, Anvesh Bharat, Mekathlon)
 * exist once so admin additions/edits/deletions remain persistent afterward.
 */
async function ensureDefaultCompetitions() {
  const existingMeta = await SeedMeta.findOne({ key: SEED_KEY });
  if (existingMeta) return;

  if (!seedPromise) {
    seedPromise = (async () => {
      const existing = await Competition.find();
      if (existing.length === 0) {
        await Competition.insertMany(DEFAULT_COMPETITIONS);
      } else {
        // Remove old placeholder test competition if present
        await Competition.deleteMany({ name: 'Browser Test Competition' });
        const byName = new Map(
          existing.map((c) => [String(c.name || '').trim().toLowerCase(), c])
        );
        for (const def of DEFAULT_COMPETITIONS) {
          const match = byName.get(def.name.toLowerCase());
          if (match) {
            await Competition.updateOne(
              { _id: match._id },
              {
                $set: {
                  image: match.image || def.image,
                  officialUrl: match.officialUrl || def.officialUrl,
                  order: def.order,
                },
              }
            );
          } else {
            await Competition.create(def);
          }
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

// Get active competitions
router.get('/', async (req, res) => {
  try {
    await ensureDefaultCompetitions();
    const competitions = await Competition.find({ isActive: true }).sort({ order: 1, createdAt: 1 });
    res.json(competitions);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching competitions', error: error.message });
  }
});

// Get all competitions including inactive (admin)
router.get('/admin', async (req, res) => {
  try {
    await ensureDefaultCompetitions();
    const competitions = await Competition.find().sort({ order: 1, createdAt: 1 });
    res.json(competitions);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching competitions', error: error.message });
  }
});

// Get single competition
router.get('/:id', async (req, res) => {
  try {
    const competition = await Competition.findById(req.params.id);
    if (!competition) {
      return res.status(404).json({ message: 'Competition not found' });
    }
    res.json(competition);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching competition', error: error.message });
  }
});

// Create competition (admin)
router.post('/', async (req, res) => {
  try {
    const competition = new Competition(req.body);
    await competition.save();
    res.status(201).json(competition);
  } catch (error) {
    res.status(400).json({ message: 'Error creating competition', error: error.message });
  }
});

// Update competition (admin)
router.put('/:id', async (req, res) => {
  try {
    const competition = await Competition.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    if (!competition) {
      return res.status(404).json({ message: 'Competition not found' });
    }
    res.json(competition);
  } catch (error) {
    res.status(400).json({ message: 'Error updating competition', error: error.message });
  }
});

// Delete competition permanently (admin)
router.delete('/:id', async (req, res) => {
  try {
    const competition = await Competition.findByIdAndDelete(req.params.id);
    if (!competition) {
      return res.status(404).json({ message: 'Competition not found' });
    }
    res.json({ message: 'Competition deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting competition', error: error.message });
  }
});

module.exports = router;
