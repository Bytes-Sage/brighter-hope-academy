const { User, Student, Class, ClassArm, Subject, AcademicSession, Term, AuditLog, sequelize } = require('../models');
const { sendResponse } = require('../utils/responseHelper');
const { getPagination, getPagingData } = require('../utils/paginate');
const cacheService = require('../services/cacheService');
const { Op } = require('sequelize');

// User Management
exports.getUsers = async (req, res, next) => {
  try {
    const { page, limit } = req.query;
    const pagination = getPagination(page, limit);

    const data = await User.findAndCountAll({
      attributes: ['id', 'firstName', 'lastName', 'email', 'role', 'isActive', 'lastLogin'],
      ...pagination,
      order: [['createdAt', 'DESC']],
    });

    const response = getPagingData(data, page, pagination.limit);
    return sendResponse(res, 200, true, 'Users fetched', response);
  } catch (error) {
    next(error);
  }
};

// Student Management
exports.createStudent = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const { firstName, lastName, email, password, role, ...studentData } = req.body;

    const user = await User.create({
      firstName,
      lastName,
      email,
      password,
      role: 'student',
    }, { transaction: t });

    const student = await Student.create({
      ...studentData,
      userId: user.id,
    }, { transaction: t });

    await t.commit();
    return sendResponse(res, 201, true, 'Student created successfully', { 
      user: { id: user.id, email: user.email }, 
      student: { id: student.id, admissionNumber: student.admissionNumber } 
    });
  } catch (error) {
    await t.rollback();
    next(error);
  }
};

exports.getStudents = async (req, res, next) => {
  try {
    const { page, limit, classId, classArmId, isActive } = req.query;
    const pagination = getPagination(page, limit);
    
    const filter = {};
    if (classId) filter.classId = classId;
    if (classArmId) filter.classArmId = classArmId;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const data = await Student.findAndCountAll({
      where: filter,
      attributes: ['id', 'admissionNumber', 'gender', 'isActive', 'classId', 'classArmId'],
      include: [{ 
        model: User, 
        as: 'user', 
        attributes: ['firstName', 'lastName', 'email', 'profilePhoto'] 
      }],
      ...pagination,
      order: [['admissionNumber', 'ASC']],
    });

    const response = getPagingData(data, page, pagination.limit);
    return sendResponse(res, 200, true, 'Students fetched', response);
  } catch (error) {
    next(error);
  }
};

// Promotion
exports.promoteStudents = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const { classId, toClassId } = req.body;

    await Student.update(
      { classId: toClassId },
      { where: { classId, isActive: true }, transaction: t }
    );

    await t.commit();
    return sendResponse(res, 200, true, 'Students promoted successfully');
  } catch (error) {
    await t.rollback();
    next(error);
  }
};

// Academic Setup - Session
exports.createSession = async (req, res, next) => {
  try {
    const session = await AcademicSession.create(req.body);
    await cacheService.del('sessions_list');
    return sendResponse(res, 201, true, 'Session created', session);
  } catch (error) {
    next(error);
  }
};

exports.getSessions = async (req, res, next) => {
  try {
    const cached = await cacheService.get('sessions_list');
    if (cached) return sendResponse(res, 200, true, 'Sessions fetched (cache)', cached);

    const sessions = await AcademicSession.findAll({
      attributes: ['id', 'name', 'isCurrent'],
      order: [['name', 'DESC']]
    });
    
    await cacheService.set('sessions_list', sessions, 3600);
    return sendResponse(res, 200, true, 'Sessions fetched', sessions);
  } catch (error) {
    next(error);
  }
}

exports.setCurrentSession = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    await AcademicSession.update({ isCurrent: false }, { where: {}, transaction: t });
    await AcademicSession.update({ isCurrent: true }, { where: { id: req.params.id }, transaction: t });
    await t.commit();
    
    await cacheService.del('sessions_list');
    await cacheService.del('current_session');
    
    return sendResponse(res, 200, true, 'Current session updated');
  } catch (error) {
    await t.rollback();
    next(error);
  }
};

// Audit Logs
exports.getAuditLogs = async (req, res, next) => {
  try {
    const { page, limit, userId, entity, action, dateFrom, dateTo } = req.query;
    const pagination = getPagination(page, limit);

    const filter = {};
    if (userId) filter.userId = userId;
    if (entity) filter.entity = entity;
    if (action) filter.action = action;
    if (dateFrom && dateTo) {
      filter.createdAt = { [Op.between]: [new Date(dateFrom), new Date(dateTo)] };
    }

    const data = await AuditLog.findAndCountAll({
      where: filter,
      attributes: ['id', 'action', 'entity', 'entityId', 'oldValues', 'newValues', 'ipAddress', 'createdAt'],
      include: [{ 
        model: User, 
        attributes: ['firstName', 'lastName'] 
      }],
      ...pagination,
      order: [['createdAt', 'DESC']],
    });

    const response = getPagingData(data, page, pagination.limit);
    return sendResponse(res, 200, true, 'Audit logs fetched', response);
  } catch (error) {
    next(error);
  }
};
