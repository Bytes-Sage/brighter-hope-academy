const Queue = require('bull');
const config = require('../config');
const { computeClassResultsInternal } = require('../services/resultService');
const logger = require('../config/logger');

const resultQueue = new Queue('result-computation', {
  redis: {
    host: config.redis.host,
    port: config.redis.port,
  },
});

resultQueue.process(async (job) => {
  const { classId, termId, sessionId, adminId } = job.data;
  logger.info(`Processing result computation job ${job.id} for class ${classId}`);
  
  try {
    const result = await computeClassResultsInternal(classId, termId, sessionId, (progress) => {
      job.progress(progress);
    });
    return result;
  } catch (error) {
    logger.error(`Result computation job ${job.id} failed: ${error.message}`);
    throw error;
  }
});

module.exports = resultQueue;
