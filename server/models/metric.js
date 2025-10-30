const mongoose = require('mongoose');

const MetricSchema = new mongoose.Schema({
  name: { type: String, required: true },
  value: { type: Number, required: true },
  tags: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Metric', MetricSchema);
