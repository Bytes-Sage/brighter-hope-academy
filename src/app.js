const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const timeout = require('connect-timeout');
const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis').default;
const Redis = require('ioredis');
const errorHandler = require('./middlewares/errorHandler');
const routes = require('./routes');
const config = require('./config');
const { sendResponse } = require('./utils/responseHelper');
const { sanitizeQuery } = require('./middlewares/sanitizeMiddleware');

const app = express();

// Redis client for rate limiting
const redisClient = new Redis({
  host: config.redis.host,
  port: config.redis.port,
});

// Helper for rate limits
const createLimiter = (windowMs, max, message) => {
  return rateLimit({
    windowMs,
    max,
    message: { success: false, message },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
      sendCommand: (...args) => redisClient.call(...args),
    }),
  });
};

// Global Middlewares
app.use(timeout('30s'));
app.use(helmet());
app.use(cors({ origin: config.clientUrl }));
app.use(compression());
app.use(express.json({ limit: '10kb' })); // Body limit
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Query Sanitization
app.use(sanitizeQuery);

// Standard Rate Limits
app.use('/api', createLimiter(15 * 60 * 1000, 100, 'Too many requests, please try again later'));

// Granular Rate Limits
app.use('/api/auth/login', createLimiter(15 * 60 * 1000, 5, 'Too many login attempts'));
app.use('/api/auth/forgot-password', createLimiter(60 * 60 * 1000, 3, 'Too many forgot password requests'));
app.use('/api/results/compute', createLimiter(60 * 60 * 1000, 10, 'Too many result computation requests'));
app.use('/api/report-cards', createLimiter(60 * 60 * 1000, 20, 'Too many report card download requests'));

// Health Check
app.get('/api/health', async (req, res) => {
  const dbStatus = await require('./models').sequelize.authenticate().then(() => 'connected').catch(() => 'disconnected');
  const redisStatus = redisClient.status === 'ready' ? 'connected' : 'disconnected';
  
  res.status(200).json({
    status: 'ok',
    uptime: process.uptime(),
    database: dbStatus,
    redis: redisStatus,
    timestamp: new Date().toISOString(),
  });
});

// Routes
app.use('/api', routes);

// Timeout Handler
app.use((req, res, next) => {
  if (!req.timedout) next();
});

// Error Handling
app.use(errorHandler);

module.exports = app;
