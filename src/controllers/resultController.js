const { Result, Score, Student, User, Subject } = require('../models');
const { sendResponse } = require('../utils/responseHelper');
const resultQueue = require('../jobs/resultQueue');
const cacheService = require('../services/cacheService');

exports.computeResults = async (req, res, next) => {
  try {
    const { classId, termId, sessionId } = req.body;
    
    // Add job to queue
    const job = await resultQueue.add({
      classId,
      termId,
      sessionId,
      adminId: req.user.id,
    });

    return sendResponse(res, 202, true, 'Result computation started', { jobId: job.id });
  } catch (error) {
    next(error);
  }
};

exports.getComputeStatus = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const job = await resultQueue.getJob(jobId);

    if (!job) {
      return sendResponse(res, 404, false, 'Job not found');
    }

    const state = await job.getState();
    const progress = job._progress;
    const result = job.returnvalue;

    return sendResponse(res, 200, true, 'Job status fetched', {
      jobId,
      state,
      progress,
      result,
    });
  } catch (error) {
    next(error);
  }
};

exports.publishResults = async (req, res, next) => {
  try {
    const { classId, termId, sessionId } = req.body;

    await Result.update(
      { isPublished: true },
      { where: { classId, termId, sessionId } }
    );

    await Score.update(
      { isPublished: true },
      { where: { classId, termId, sessionId } }
    );

    // Bulk invalidate result caches for this class/term/session
    // This is a bit tricky with patterns, we'll just let them expire or del individually if needed
    // A better way is to include it in the publish logic

    return sendResponse(res, 200, true, 'Results published successfully');
  } catch (error) {
    next(error);
  }
};

exports.getStudentResult = async (req, res, next) => {
  try {
    const { studentId } = req.params;
    const { termId, sessionId } = req.query;

    if (req.user.role === 'student') {
        const student = await Student.findOne({ where: { userId: req.user.id } });
        if (student.id !== studentId) {
            return sendResponse(res, 403, false, 'Not authorized to view this result');
        }
    }

    // Try cache first
    const cacheKey = `result_${studentId}_${termId}_${sessionId}`;
    const cachedResult = await cacheService.get(cacheKey);
    if (cachedResult) {
      res.set('Cache-Control', 'public, max-age=86400'); // Cache for 24h on client too if published
      return sendResponse(res, 200, true, 'Result fetched (from cache)', cachedResult);
    }

    const result = await Result.findOne({
      where: { studentId, termId, sessionId, isPublished: true },
      attributes: ['id', 'totalScore', 'averageScore', 'position', 'outOf', 'principalRemark', 'teacherRemark'],
    });

    if (!result) {
      return sendResponse(res, 404, false, 'Result not found or not published');
    }

    const scores = await Score.findAll({
      where: { studentId, termId, sessionId, isPublished: true },
      attributes: ['id', 'firstCA', 'secondCA', 'assignment', 'exam', 'total'],
      include: [{ model: Subject, attributes: ['name'] }],
    });

    const data = { result, scores };
    
    // Set cache for 24 hours
    await cacheService.set(cacheKey, data, 86400);

    res.set('Cache-Control', 'no-store'); // Sensitive data, but we can use no-store or private
    return sendResponse(res, 200, true, 'Result fetched', data);
  } catch (error) {
    next(error);
  }
};
