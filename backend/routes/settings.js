const express = require('express');
const router = express.Router();
const SiteSettings = require('../models/SiteSettings');

async function getOrCreateSettings() {
  let settings = await SiteSettings.findOne({ key: 'main' });
  if (!settings) {
    settings = await SiteSettings.create({
      key: 'main',
      heroVideoUrl: '/Mix workshops reel.mp4',
      heroPosterUrl: '/robot_image_1.webp',
    });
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

router.put('/', async (req, res) => {
  try {
    const { heroVideoUrl, heroPosterUrl, partnerBandImages } = req.body;
    const settings = await SiteSettings.findOneAndUpdate(
      { key: 'main' },
      {
        $set: {
          ...(heroVideoUrl !== undefined ? { heroVideoUrl } : {}),
          ...(heroPosterUrl !== undefined ? { heroPosterUrl } : {}),
          ...(Array.isArray(partnerBandImages) ? { partnerBandImages } : {}),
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
