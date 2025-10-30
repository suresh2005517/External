// Simple seeder to add sample metrics
const mongoose = require('mongoose');
const Metric = require('./models/metric');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mean_cache_analytics';

async function seed() {
  await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to MongoDB for seeding');

  await Metric.deleteMany({});

  const samples = [
    { name: 'visits', value: 10, tags: ['home'] },
    { name: 'visits', value: 5, tags: ['about'] },
    { name: 'clicks', value: 2, tags: ['cta'] },
    { name: 'visits', value: 7, tags: ['home'] },
    { name: 'errors', value: 1, tags: ['500'] }
  ];

  await Metric.insertMany(samples);
  console.log('Seeded sample metrics');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
