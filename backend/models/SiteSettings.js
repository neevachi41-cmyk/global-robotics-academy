const mongoose = require('mongoose');

const siteSettingsSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true,
    default: 'main',
  },
  heroVideoUrl: {
    type: String,
    default: '/Mix workshops reel.mp4',
    trim: true,
  },
  heroPosterUrl: {
    type: String,
    default: '/robot_image_1.webp',
    trim: true,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('SiteSettings', siteSettingsSchema);
