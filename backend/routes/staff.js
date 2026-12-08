const express = require('express');
const router = express.Router();
const StaffMember = require('../models/StaffMember');
const SeedMeta = require('../models/SeedMeta');
const DEFAULT_STAFF = require('../data/defaultStaff');

const SEED_KEY = 'staff_v1';
let seedPromise = null;

async function ensureDefaultStaff() {
  const existingMeta = await SeedMeta.findOne({ key: SEED_KEY });
  if (existingMeta) return;

  if (!seedPromise) {
    seedPromise = (async () => {
      const count = await StaffMember.countDocuments();
      if (count === 0) {
        await StaffMember.insertMany(DEFAULT_STAFF);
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
    await ensureDefaultStaff();
    const items = await StaffMember.find({ isActive: true }).sort({ order: 1, createdAt: 1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching GRA people', error: error.message });
  }
});

router.get('/admin', async (req, res) => {
  try {
    await ensureDefaultStaff();
    const items = await StaffMember.find().sort({ order: 1, createdAt: 1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching GRA people', error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const item = new StaffMember(req.body);
    await item.save();
    res.status(201).json(item);
  } catch (error) {
    res.status(400).json({ message: 'Error creating team member', error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const item = await StaffMember.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    if (!item) {
      return res.status(404).json({ message: 'Team member not found' });
    }
    res.json(item);
  } catch (error) {
    res.status(400).json({ message: 'Error updating team member', error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const item = await StaffMember.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Team member not found' });
    }
    res.json({ message: 'Team member deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting team member', error: error.message });
  }
});

module.exports = router;
