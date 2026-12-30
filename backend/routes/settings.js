const express = require('express');
const router = express.Router();
const SiteSettings = require('../models/SiteSettings');
const { requireAuth } = require('../middleware/auth');

async function getOrCreateSettings() {
  let settings = await SiteSettings.findOne({ key: 'main' });
  if (!settings) {
    settings = await SiteSettings.create({
      key: 'main',
      heroVideoUrl: '/Mix workshops reel.mp4',
      heroPosterUrl: '',
    });
  } else if (/^\/?robot_image_\d+\.webp$/i.test(settings.heroPosterUrl || '')) {
    settings.heroPosterUrl = '';
    await settings.save();
  }
  return settings;
}

router.get('/', async (req, res) => {
  try {
    const settings = await getOrCreateSettings();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching site settings', error: error.message });
  }
});

router.put('/', requireAuth, async (req, res) => {
  try {
    const { heroVideoUrl, heroPosterUrl, heroVideoSettings, partnerBandImages, featureFlags } = req.body;
    const settings = await SiteSettings.findOneAndUpdate(
      { key: 'main' },
      {
        $set: {
          ...(heroVideoUrl !== undefined ? { heroVideoUrl } : {}),
          ...(heroPosterUrl !== undefined ? { heroPosterUrl } : {}),
          ...(heroVideoSettings && typeof heroVideoSettings === 'object' ? { heroVideoSettings } : {}),
          ...(Array.isArray(partnerBandImages) ? { partnerBandImages } : {}),
          ...(featureFlags && typeof featureFlags === 'object' ? { featureFlags } : {}),
          updatedAt: Date.now(),
        },
      },
      { new: true, upsert: true, runValidators: true }
    );
    res.json(settings);
  } catch (error) {
    res.status(400).json({ message: 'Error updating site settings', error: error.message });
  }
});

module.exports = router;
