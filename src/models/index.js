const sequelize = require('../config/database');
const User = require('./User');
const Student = require('./Student');
const Class = require('./Class');
const ClassArm = require('./ClassArm');
const Subject = require('./Subject');
const AcademicSession = require('./AcademicSession');
const Term = require('./Term');
const Score = require('./Score');
const Result = require('./Result');
const AuditLog = require('./AuditLog');

// User & Student
User.hasOne(Student, { foreignKey: 'userId', as: 'studentProfile', onDelete: 'CASCADE' });
Student.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Student & Parent (User with role=parent)
User.hasMany(Student, { foreignKey: 'parentId', as: 'children' });
Student.belongsTo(User, { foreignKey: 'parentId', as: 'parent' });

// Class & ClassArm
Class.hasMany(ClassArm, { foreignKey: 'classId', as: 'arms' });
ClassArm.belongsTo(Class, { foreignKey: 'classId', as: 'class' });

// ClassArm & Teacher (User)
User.hasMany(ClassArm, { foreignKey: 'teacherId', as: 'managedArms' });
ClassArm.belongsTo(User, { foreignKey: 'teacherId', as: 'classTeacher' });

// Class & Student
Class.hasMany(Student, { foreignKey: 'classId', as: 'students' });
Student.belongsTo(Class, { foreignKey: 'classId', as: 'class' });

// ClassArm & Student
ClassArm.hasMany(Student, { foreignKey: 'classArmId', as: 'students' });
Student.belongsTo(ClassArm, { foreignKey: 'classArmId', as: 'classArm' });

// Class & Subject
Class.hasMany(Subject, { foreignKey: 'classId', as: 'subjects' });
Subject.belongsTo(Class, { foreignKey: 'classId', as: 'class' });

// Subject & Teacher (User)
User.hasMany(Subject, { foreignKey: 'teacherId', as: 'taughtSubjects' });
Subject.belongsTo(User, { foreignKey: 'teacherId', as: 'teacher' });

// AcademicSession & Term
AcademicSession.hasMany(Term, { foreignKey: 'sessionId', as: 'terms' });
Term.belongsTo(AcademicSession, { foreignKey: 'sessionId', as: 'session' });

// Score Associations
Student.hasMany(Score, { foreignKey: 'studentId' });
Score.belongsTo(Student, { foreignKey: 'studentId' });

Subject.hasMany(Score, { foreignKey: 'subjectId' });
Score.belongsTo(Subject, { foreignKey: 'subjectId' });

Term.hasMany(Score, { foreignKey: 'termId' });
Score.belongsTo(Term, { foreignKey: 'termId' });

AcademicSession.hasMany(Score, { foreignKey: 'sessionId' });
Score.belongsTo(AcademicSession, { foreignKey: 'sessionId' });

Class.hasMany(Score, { foreignKey: 'classId' });
Score.belongsTo(Class, { foreignKey: 'classId' });

User.hasMany(Score, { foreignKey: 'enteredBy', as: 'enteredScores' });
Score.belongsTo(User, { foreignKey: 'enteredBy', as: 'teacher' });

// Result Associations
Student.hasMany(Result, { foreignKey: 'studentId' });
Result.belongsTo(Student, { foreignKey: 'studentId' });

Term.hasMany(Result, { foreignKey: 'termId' });
Result.belongsTo(Term, { foreignKey: 'termId' });

AcademicSession.hasMany(Result, { foreignKey: 'sessionId' });
Result.belongsTo(AcademicSession, { foreignKey: 'sessionId' });

Class.hasMany(Result, { foreignKey: 'classId' });
Result.belongsTo(Class, { foreignKey: 'classId' });

// AuditLog Associations
User.hasMany(AuditLog, { foreignKey: 'userId' });
AuditLog.belongsTo(User, { foreignKey: 'userId' });

module.exports = {
  sequelize,
  User,
  Student,
  Class,
  ClassArm,
  Subject,
  AcademicSession,
  Term,
  Score,
  Result,
  AuditLog,
};
