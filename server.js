const app = require('./src/app');
const { sequelize } = require('./src/models');
const logger = require('./src/config/logger');
const { initBrowser, closeBrowser } = require('./src/services/pdfService');
const config = require('./src/config');
require('./src/jobs/backupJob');

const PORT = config.port;

const startServer = async () => {
  try {
    // 1. Database Connection
    await sequelize.authenticate();
    logger.info('Database connected successfully.');

    if (config.env === 'development') {
      await sequelize.sync({ alter: true });
      logger.info('Database models synced.');
    }

    // 2. Initialize Puppeteer
    await initBrowser();

    // 3. Start Server
    const server = app.listen(PORT, () => {
      logger.info(`Server running in ${config.env} mode on port ${PORT}`);
    });

    // 4. Graceful Shutdown
    const shutdown = async (signal) => {
      logger.info(`${signal} received. Starting graceful shutdown...`);
      
      // Stop accepting new requests
      server.close(async () => {
        logger.info('HTTP server closed.');
        
        try {
          // Close DB connection
          await sequelize.close();
          logger.info('Database connection closed.');

          // Close Puppeteer
          await closeBrowser();
          logger.info('Puppeteer browser closed.');

          // Redis and Bull usually handle their own or close via their clients
          // If we had a direct redis client here we'd close it
          
          process.exit(0);
        } catch (err) {
          logger.error('Error during shutdown:', err);
          process.exit(1);
        }
      });

      // Force shutdown if it takes too long
      setTimeout(() => {
        logger.error('Could not close connections in time, forcefully shutting down');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

  } catch (error) {
    logger.error('Unable to start the server:', error);
    process.exit(1);
  }
};

startServer();
