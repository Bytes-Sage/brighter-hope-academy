const { Subject, Class, ClassArm, Score, Student, User } = require('../models');
const { sendResponse } = require('../utils/responseHelper');

exports.getDashboard = async (req, res, next) => {
  try {
    const subjects = await Subject.findAll({
      where: { teacherId: req.user.id },
      include: [{ model: Class, attributes: ['name'] }],
    });

    const classArms = await ClassArm.findAll({
      where: { teacherId: req.user.id },
      include: [{ model: Class, attributes: ['name'] }],
    });

    return sendResponse(res, 200, true, 'Teacher dashboard data fetched', {
      assignedSubjects: subjects,
      managedClasses: classArms,
    });
  } catch (error) {
    next(error);
  }
};

exports.getClasses = async (req, res, next) => {
  try {
    const classes = await Class.findAll();
    return sendResponse(res, 200, true, 'Classes fetched', classes);
  } catch (error) {
    next(error);
  }
};
