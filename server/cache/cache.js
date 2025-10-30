const NodeCache = require('node-cache');
const redis = require('redis');

let client = null;
let memory = null;
let useRedis = false;

async function init() {
  const redisUrl = process.env.REDIS_URL;
  if (redisUrl) {
    // Try to connect to Redis
    client = redis.createClient({ url: redisUrl });
    client.on('error', (err) => console.error('Redis error', err));
    await client.connect();
    useRedis = true;
    console.log('Cache: using Redis at', redisUrl);
    return;
  }

  // Fallback to in-memory cache
  memory = new NodeCache();
  useRedis = false;
  console.log('Cache: using in-memory NodeCache fallback');
}

async function get(key) {
  if (useRedis && client) {
    const v = await client.get(key);
    return v;
  }
  return memory.get(key);
}

async function set(key, value, ttlSeconds) {
  if (useRedis && client) {
    if (ttlSeconds) {
      await client.set(key, value, { EX: ttlSeconds });
    } else {
      await client.set(key, value);
    }
    return;
  }
  memory.set(key, value, ttlSeconds);
}

async function del(key) {
  if (useRedis && client) {
    await client.del(key);
    return;
  }
  memory.del(key);
}

module.exports = { init, get, set, del };
