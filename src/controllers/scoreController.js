const { Score, Student, Subject, Term, AcademicSession, AuditLog, User, sequelize } = require('../models');
const { sendResponse } = require('../utils/responseHelper');
const { getPagination, getPagingData } = require('../utils/paginate');

exports.enterScore = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const { studentId, subjectId, termId, sessionId, classId, firstCA, secondCA, assignment, exam } = req.body;

    const term = await Term.findByPk(termId);
    if (term.isLocked) {
      return sendResponse(res, 400, false, 'This term is locked for score entry');
    }

    if (req.user.role === 'teacher') {
      const subject = await Subject.findByPk(subjectId);
      if (subject.teacherId !== req.user.id) {
        return sendResponse(res, 403, false, 'You are not authorized to enter scores for this subject');
      }
    }

    const total = (firstCA || 0) + (secondCA || 0) + (assignment || 0) + (exam || 0);

    const [score, created] = await Score.findOrCreate({
      where: { studentId, subjectId, termId, sessionId, classId },
      defaults: { ...req.body, total, enteredBy: req.user.id },
      transaction: t,
    });

    if (!created) {
      const oldValues = score.toJSON();
      await score.update({ ...req.body, total, enteredBy: req.user.id }, { transaction: t });
      
      await AuditLog.create({
        userId: req.user.id,
        action: 'UPDATE_SCORE',
        entity: 'Score',
        entityId: score.id,
        oldValues,
        newValues: score.toJSON(),
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      }, { transaction: t });
    } else {
      await AuditLog.create({
        userId: req.user.id,
        action: 'CREATE_SCORE',
        entity: 'Score',
        entityId: score.id,
        newValues: score.toJSON(),
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      }, { transaction: t });
    }

    await t.commit();
    return sendResponse(res, 201, true, 'Score saved successfully', score);
  } catch (error) {
    await t.rollback();
    next(error);
  }
};

exports.getScores = async (req, res, next) => {
  try {
    const { page, limit, classId, subjectId, termId, sessionId } = req.query;
    const pagination = getPagination(page, limit);

    const filter = {};
    if (classId) filter.classId = classId;
    if (subjectId) filter.subjectId = subjectId;
    if (termId) filter.termId = termId;
    if (sessionId) filter.sessionId = sessionId;

    const data = await Score.findAndCountAll({
      where: filter,
      attributes: ['id', 'firstCA', 'secondCA', 'assignment', 'exam', 'total', 'isPublished'],
      include: [
        { 
          model: Student, 
          attributes: ['id', 'admissionNumber'],
          include: [{ model: User, as: 'user', attributes: ['firstName', 'lastName'] }] 
        },
        { model: Subject, attributes: ['id', 'name'] },
      ],
      ...pagination,
      order: [['total', 'DESC']],
    });

    const response = getPagingData(data, page, pagination.limit);
    return sendResponse(res, 200, true, 'Scores fetched', response);
  } catch (error) {
    next(error);
  }
};
