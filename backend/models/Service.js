const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      default: '',
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    subtitle: {
      type: String,
      default: '',
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    bullets: {
      type: [String],
      default: [],
    },
    image: {
      type: String,
      default: '',
    },
    link: {
      type: String,
      default: '/programs',
      trim: true,
    },
    ctaText: {
      type: String,
      default: '',
      trim: true,
    },
    positionClass: {
      type: String,
      default: '',
      trim: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Service', serviceSchema);
