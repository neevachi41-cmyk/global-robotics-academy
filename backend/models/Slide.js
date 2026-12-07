const mongoose = require('mongoose');

const slideSchema = new mongoose.Schema({
  section: {
    type: String,
    enum: ['hero', 'momentum'],
    required: true,
  },
  title: {
    type: String,
    default: '',
    trim: true,
  },
  alt: {
    type: String,
    default: '',
    trim: true,
  },
  imageUrl: {
    type: String,
    required: true,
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
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Slide', slideSchema);
