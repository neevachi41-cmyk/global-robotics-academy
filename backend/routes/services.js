const express = require('express');
const router = express.Router();
const Service = require('../models/Service');
const DEFAULT_SERVICES = require('../data/defaultServices');

let seedPromise = null;

/**
 * Auto-seed default service boxes when the collection is empty.
 */
async function ensureDefaultServices() {
  const count = await Service.countDocuments();
  if (count > 0) return;

  if (!seedPromise) {
    seedPromise = (async () => {
      const currentCount = await Service.countDocuments();
      if (currentCount === 0) {
        await Service.insertMany(DEFAULT_SERVICES);
      }
    })().finally(() => {
      seedPromise = null;
    });
  }
  await seedPromise;
}

function normalizeServicePayload(body = {}) {
  const payload = { ...body };
  if (typeof payload.bullets === 'string') {
    payload.bullets = payload.bullets
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean);
  } else if (Array.isArray(payload.bullets)) {
    payload.bullets = payload.bullets.map((item) => String(item).trim()).filter(Boolean);
  }
  if (Object.prototype.hasOwnProperty.call(payload, 'image')) {
    payload.image = payload.image == null ? '' : String(payload.image);
  }
  if (payload.order !== undefined) {
    payload.order = Number(payload.order) || 0;
  }
  delete payload._id;
  delete payload.__v;
  delete payload.createdAt;
  delete payload.updatedAt;
  return payload;
}

// Get active services (public)
router.get('/', async (req, res) => {
  try {
    await ensureDefaultServices();
    const services = await Service.find({ isActive: true }).sort({ order: 1, createdAt: 1 });
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching services', error: error.message });
  }
});

// Get all services including inactive (admin)
router.get('/admin', async (req, res) => {
  try {
    await ensureDefaultServices();
    const services = await Service.find().sort({ order: 1, createdAt: 1 });
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching services', error: error.message });
  }
});

// Get single service by ID
router.get('/:id', async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    res.json(service);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching service', error: error.message });
  }
});

// Create service (admin)
router.post('/', async (req, res) => {
  try {
    const payload = normalizeServicePayload(req.body);
    const service = new Service(payload);
    await service.save();
    res.status(201).json(service);
  } catch (error) {
    res.status(400).json({ message: 'Error creating service', error: error.message });
  }
});

// Update service (admin)
router.put('/:id', async (req, res) => {
  try {
    const payload = normalizeServicePayload(req.body);
    const service = await Service.findByIdAndUpdate(
      req.params.id,
      { $set: payload },
      { new: true, runValidators: true }
    );
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    res.json(service);
  } catch (error) {
    res.status(400).json({ message: 'Error updating service', error: error.message });
  }
});

// Delete service (admin)
router.delete('/:id', async (req, res) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    res.json({ message: 'Service deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting service', error: error.message });
  }
});

module.exports = router;
