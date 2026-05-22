const { Score, Result, Student, Subject, User, sequelize } = require('../models');
const { getTeacherRemark, getPrincipalRemark } = require('../utils/gradeCalculator');
const { calculatePositions } = require('../utils/positionCalculator');
const cacheService = require('./cacheService');
const logger = require('../config/logger');

/**
 * Optimized Result Computation
 * - Fetches all data in batch
 * - Processes in memory using Maps
 * - Bulk upserts results
 */
const computeClassResultsInternal = async (classId, termId, sessionId, updateProgress = () => {}) => {
  const startTime = Date.now();
  
  // 1. Fetch all active students in the class
  const students = await Student.findAll({
    where: { classId, isActive: true },
    attributes: ['id'],
    raw: true,
  });

  if (students.length === 0) {
    throw new Error('No students found in this class');
  }

  updateProgress(10);

  // 2. Fetch ALL scores for the entire class/term/session in ONE query
  const allScores = await Score.findAll({
    where: { classId, termId, sessionId },
    attributes: ['studentId', 'total'],
    raw: true,
  });

  updateProgress(30);

  // 3. Process in memory using JavaScript Maps
  const studentScoresMap = new Map();
  allScores.forEach(score => {
    if (!studentScoresMap.has(score.studentId)) {
      studentScoresMap.set(score.studentId, []);
    }
    studentScoresMap.get(score.studentId).push(score.total);
  });

  const computedResults = [];
  students.forEach(student => {
    const scores = studentScoresMap.get(student.id);
    if (scores && scores.length > 0) {
      const totalScore = scores.reduce((a, b) => a + b, 0);
      const averageScore = parseFloat((totalScore / scores.length).toFixed(2));

      computedResults.push({
        studentId: student.id,
        termId,
        sessionId,
        classId,
        totalScore,
        averageScore,
        teacherRemark: getTeacherRemark(averageScore),
        principalRemark: getPrincipalRemark(averageScore),
      });
    }
  });

  updateProgress(60);

  if (computedResults.length === 0) {
    return { message: 'No scores found to compute results', count: 0 };
  }

  // 4. Rank students and assign positions
  const rankedResults = calculatePositions(computedResults);
  const outOf = rankedResults.length;
  
  // Add outOf to each result
  const finalResults = rankedResults.map(r => ({ ...r, outOf }));

  updateProgress(80);

  // 5. Bulk upsert using bulkCreate with updateOnDuplicate
  // Note: Sequelize bulkCreate with updateOnDuplicate needs unique constraints to work correctly
  // We'll use a transaction for safety
  await sequelize.transaction(async (t) => {
    await Result.bulkCreate(finalResults, {
      updateOnDuplicate: ['totalScore', 'averageScore', 'position', 'outOf', 'teacherRemark', 'principalRemark', 'updatedAt'],
      transaction: t,
    });
  });

  // Invalidate relevant caches
  students.forEach(s => {
    cacheService.del(`result_${s.id}_${termId}_${sessionId}`);
  });

  const duration = Date.now() - startTime;
  logger.info(`Result computation for class ${classId} took ${duration}ms for ${outOf} students`);

  updateProgress(100);

  return {
    message: `Results computed successfully for ${outOf} students`,
    count: outOf,
    durationMs: duration,
  };
};

module.exports = {
  computeClassResultsInternal,
};
