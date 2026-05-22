const { Student, User, Class, ClassArm, Score, Subject, Result, AcademicSession, Term } = require('../models');
const { sendResponse } = require('../utils/responseHelper');
const { getPagination, getPagingData } = require('../utils/paginate');

exports.getProfile = async (req, res, next) => {
  try {
    const student = await Student.findOne({
      where: { userId: req.user.id },
      attributes: ['id', 'admissionNumber', 'dateOfBirth', 'gender', 'address', 'stateOfOrigin', 'admissionDate'],
      include: [
        { model: User, as: 'user', attributes: ['firstName', 'lastName', 'email', 'phone', 'profilePhoto'] },
        { model: Class, as: 'class', attributes: ['name'] },
        { model: ClassArm, as: 'classArm', attributes: ['name'] },
      ],
    });

    if (!student) {
      return sendResponse(res, 404, false, 'Student profile not found');
    }

    return sendResponse(res, 200, true, 'Profile fetched', student);
  } catch (error) {
    next(error);
  }
};

exports.getMyResults = async (req, res, next) => {
  try {
    const { page, limit } = req.query;
    const pagination = getPagination(page, limit);

    const student = await Student.findOne({ where: { userId: req.user.id } });
    if (!student) return sendResponse(res, 404, false, 'Student not found');

    const data = await Result.findAndCountAll({
      where: { studentId: student.id, isPublished: true },
      attributes: ['id', 'totalScore', 'averageScore', 'position', 'outOf', 'principalRemark', 'teacherRemark'],
      include: [
        { model: AcademicSession, attributes: ['name'] },
        { model: Term, attributes: ['name'] },
        { model: Class, attributes: ['name'] },
      ],
      ...pagination,
      order: [['createdAt', 'DESC']],
    });

    const response = getPagingData(data, page, pagination.limit);
    return sendResponse(res, 200, true, 'Results fetched', response);
  } catch (error) {
    next(error);
  }
};
