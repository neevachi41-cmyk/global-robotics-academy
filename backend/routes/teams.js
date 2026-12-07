const express = require('express');
const router = express.Router();
const Team = require('../models/Team');
const SeedMeta = require('../models/SeedMeta');
const DEFAULT_TEAMS = require('../data/defaultTeams');

let seedPromise = null;

/**
 * Seed default teams strictly once so admin deletions stay deleted.
 */
async function ensureDefaultTeams() {
  const existingMeta = await SeedMeta.findOne({ key: 'teams' });
  if (existingMeta) return;

  if (!seedPromise) {
    seedPromise = (async () => {
      const count = await Team.countDocuments();
      if (count === 0) {
        await Team.insertMany(DEFAULT_TEAMS);
      }
      await SeedMeta.updateOne(
        { key: 'teams' },
        { $setOnInsert: { key: 'teams', initializedAt: new Date() } },
        { upsert: true }
      );
    })().finally(() => {
      seedPromise = null;
    });
  }
  await seedPromise;
}

// Get all active teams
router.get('/', async (req, res) => {
  try {
    await ensureDefaultTeams();
    const teams = await Team.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).populate('competitions');
    res.json(teams);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching teams', error: error.message });
  }
});

// Get all teams including inactive (admin)
router.get('/admin', async (req, res) => {
  try {
    await ensureDefaultTeams();
    const teams = await Team.find().sort({ order: 1, createdAt: 1 }).populate('competitions');
    res.json(teams);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching teams', error: error.message });
  }
});

// Get single team
router.get('/:id', async (req, res) => {
  try {
    const team = await Team.findById(req.params.id).populate('competitions');
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }
    res.json(team);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching team', error: error.message });
  }
});

// Create team (admin only)
router.post('/', async (req, res) => {
  try {
    const team = new Team(req.body);
    await team.save();
    res.status(201).json(team);
  } catch (error) {
    res.status(400).json({ message: 'Error creating team', error: error.message });
  }
});

// Update team (admin only)
router.put('/:id', async (req, res) => {
  try {
    const team = await Team.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }
    res.json(team);
  } catch (error) {
    res.status(400).json({ message: 'Error updating team', error: error.message });
  }
});

// Remove team permanently (admin only)
router.delete('/:id', async (req, res) => {
  try {
    const team = await Team.findByIdAndDelete(req.params.id);
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }
    res.json({ message: 'Team removed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error removing team', error: error.message });
  }
});

module.exports = router;
