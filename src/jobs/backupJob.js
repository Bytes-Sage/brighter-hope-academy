const cron = require('node-cron');
const { runBackup } = require('../services/backupService');
const logger = require('../config/logger');

// Schedule: Every day at 2:00 AM
cron.schedule('0 2 * * *', () => {
  logger.info('Starting automated database backup...');
  runBackup();
});

logger.info('Backup job scheduled (0 2 * * *).');
