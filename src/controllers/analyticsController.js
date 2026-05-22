const { Student, User, Subject, Score, Result, sequelize } = require('../models');
const { sendResponse } = require('../utils/responseHelper');
const { getPagination, getPagingData } = require('../utils/paginate');
const { Op } = require('sequelize');

exports.getOverview = async (req, res, next) => {
  try {
    const totalStudents = await Student.count({ where: { isActive: true } });
    const totalTeachers = await User.count({ where: { role: 'teacher', isActive: true } });
    const totalSubjects = await Subject.count({ where: { isActive: true } });

    const { sessionId, termId } = req.query;
    let passRate = 0;

    if (sessionId && termId) {
        const totalResults = await Result.count({ where: { sessionId, termId } });
        const passedResults = await Result.count({
            where: {
                sessionId,
                termId,
                averageScore: { [Op.gte]: 40 }
            }
        });
        passRate = totalResults > 0 ? (passedResults / totalResults) * 100 : 0;
    }

    return sendResponse(res, 200, true, 'Overview analytics fetched', {
      totalStudents,
      totalTeachers,
      totalSubjects,
      passRate: passRate.toFixed(2),
    });
  } catch (error) {
    next(error);
  }
};

exports.getClassPerformance = async (req, res, next) => {
  try {
    const { page, limit, classId, termId, sessionId } = req.query;
    const pagination = getPagination(page, limit);

    const data = await Result.findAndCountAll({
      where: { classId, termId, sessionId },
      attributes: ['id', 'studentId', 'totalScore', 'averageScore', 'position'],
      include: [{ 
        model: Student, 
        attributes: ['admissionNumber'],
        include: [{ model: User, as: 'user', attributes: ['firstName', 'lastName'] }]
      }],
      ...pagination,
      order: [['averageScore', 'DESC']],
    });

    if (data.count === 0) {
      return sendResponse(res, 404, false, 'No results found for this class');
    }

    // For class-wide metrics, we might need another query or aggregates
    // but for pagination we return the list
    const response = getPagingData(data, page, pagination.limit);

    return sendResponse(res, 200, true, 'Class performance fetched', response);
  } catch (error) {
    next(error);
  }
};
