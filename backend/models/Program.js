const mongoose = require('mongoose');

const programSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    trim: true,
    default: ''
  },
  section: {
    type: String,
    trim: true,
    default: 'Online Courses'
  },
  badge: {
    type: String,
    trim: true,
    default: 'Online'
  },
  variant: {
    type: String,
    trim: true,
    default: 'online'
  },
  kind: {
    type: String,
    trim: true,
    default: 'arduino'
  },
  tagline: {
    type: String,
    trim: true,
    default: ''
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    default: 'Robotics',
    trim: true
  },
  duration: {
    type: String,
    default: ''
  },
  ageGroup: {
    type: String,
    default: ''
  },
  price: {
    type: String,
    default: ''
  },
  priceNote: {
    type: String,
    default: ''
  },
  rating: {
    type: String,
    default: '4.9'
  },
  ratingCount: {
    type: String,
    default: '120+'
  },
  skillLevel: {
    type: String,
    default: ''
  },
  icon: {
    type: String,
    default: 'fa-solid fa-robot'
  },
  highlights: [{
    type: String
  }],
  overview: [{
    type: String
  }],
  studentGains: [{
    type: String
  }],
  programEnables: [{
    type: String
  }],
  phases: [{
    number: String,
    title: String,
    subtitle: String,
    topics: [{ type: String }],
    outcome: { type: String, default: '' }
  }],
  toolkit: [{
    sr: Number,
    name: { type: String, default: '' },
    qty: { type: mongoose.Schema.Types.Mixed, default: '' }
  }],
  implementation: {
    totalDuration: { type: String, default: '' },
    format: { type: String, default: '' },
    batchSize: { type: String, default: '' },
    mode: { type: String, default: '' }
  },
  images: [{
    type: mongoose.Schema.Types.Mixed
  }],
  trainer: {
    name: { type: String, default: '' },
    role: { type: String, default: '' },
    bio: { type: String, default: '' },
    photo: { type: String, default: '' }
  },
  addonKits: [{
    name: { type: String, default: '' },
    price: { type: String, default: '' },
    description: { type: String, default: '' },
    image: { type: String, default: '' }
  }],
  features: [{
    type: String
  }],
  prerequisites: [{
    type: String
  }],
  learningOutcomes: [{
    type: String
  }],
  order: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Program', programSchema);
