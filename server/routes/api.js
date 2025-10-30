const express = require('express');
const router = express.Router();
const Metric = require('../models/metric');
const cache = require('../cache/cache');

// GET /api/metrics - returns aggregated metrics, cached
router.get('/metrics', async (req, res) => {
  const cacheKey = 'metrics:all';
  try {
    const cached = await cache.get(cacheKey);
    if (cached) {
      return res.json({ cached: true, data: JSON.parse(cached) });
    }

    // Example aggregation: group by name, sum values and count
    const agg = await Metric.aggregate([
      { $group: { _id: '$name', total: { $sum: '$value' }, count: { $sum: 1 } } },
      { $project: { name: '$_id', total: 1, count: 1, _id: 0 } }
    ]);

    const ttl = 60; // seconds - tuning parameter
    await cache.set(cacheKey, JSON.stringify(agg), ttl);

    res.json({ cached: false, data: agg });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/metrics - create metric and invalidate cache
router.post('/metrics', async (req, res) => {
  try {
    const { name, value, tags } = req.body;
    const m = new Metric({ name, value, tags });
    await m.save();
    // Invalidate related cache keys (simple approach)
    await cache.del('metrics:all');
    res.status(201).json(m);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Invalid payload' });
  }
});

module.exports = router;
