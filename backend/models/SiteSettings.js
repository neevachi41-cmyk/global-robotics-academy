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
  partnerBandImages: {
    type: [
      {
        title: { type: String, default: '', trim: true },
        image: { type: String, required: true, trim: true },
      },
    ],
    default: [
      { title: 'School Robotics Championships', image: '/P 1.jpeg' },
      { title: 'IRC League', image: '/P 2.jpeg' },
      { title: 'Smart India Hackathon – Hardware Edition', image: '/P 3.jpeg' },
      { title: 'ABU Robocon India', image: '/P 4.jpeg' },
    ],
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('SiteSettings', siteSettingsSchema);
