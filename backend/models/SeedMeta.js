const mongoose = require('mongoose');

const seedMetaSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true,
  },
  initializedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('SeedMeta', seedMetaSchema);
