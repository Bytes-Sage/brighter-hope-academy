const Redis = require('ioredis');
const config = require('../config');
const logger = require('../config/logger');

let redis;

if (config.env === 'production' || process.env.REDIS_HOST) {
  redis = new Redis({
    host: config.redis.host,
    port: config.redis.port,
    retryStrategy: (times) => {
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
  });

  redis.on('error', (err) => {
    logger.error('Redis connection error:', err);
  });

  redis.on('connect', () => {
    logger.info('Connected to Redis');
  });
}

const get = async (key) => {
  if (!redis) return null;
  try {
    const data = await redis.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    logger.error(`Redis GET error for key ${key}:`, error);
    return null;
  }
};

const set = async (key, value, ttlSeconds = 3600) => {
  if (!redis) return;
  try {
    const stringValue = JSON.stringify(value);
    await redis.setex(key, ttlSeconds, stringValue);
  } catch (error) {
    logger.error(`Redis SET error for key ${key}:`, error);
  }
};

const del = async (key) => {
  if (!redis) return;
  try {
    await redis.del(key);
  } catch (error) {
    logger.error(`Redis DEL error for key ${key}:`, error);
  }
};

const delByPattern = async (pattern) => {
  if (!redis) return;
  try {
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } catch (error) {
    logger.error(`Redis DEL pattern error for pattern ${pattern}:`, error);
  }
};

module.exports = {
  get,
  set,
  del,
  delByPattern,
};
