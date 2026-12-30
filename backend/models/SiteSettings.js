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
    default: '',
    trim: true,
  },
  heroVideoSettings: {
    fit: { type: String, enum: ['cover', 'contain'], default: 'cover' },
    widthPct: { type: Number, default: 72 },
    zoom: { type: Number, default: 1 },
    positionX: { type: Number, default: 50 },
    positionY: { type: Number, default: 50 },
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
  featureFlags: {
    freeTrialPopup: { type: Boolean, default: true },
    demoLectureForm: { type: Boolean, default: true },
    videoTestimonials: { type: Boolean, default: true },
    partnerCultureSlider: { type: Boolean, default: true },
    servicesPartnershipPages: { type: Boolean, default: true },
    maintenanceBanner: { type: Boolean, default: false },
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('SiteSettings', siteSettingsSchema);
