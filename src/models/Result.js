const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Result = sequelize.define('Result', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  totalScore: {
    type: DataTypes.FLOAT,
  },
  averageScore: {
    type: DataTypes.FLOAT,
  },
  position: {
    type: DataTypes.INTEGER,
  },
  outOf: {
    type: DataTypes.INTEGER,
  },
  principalRemark: {
    type: DataTypes.TEXT,
  },
  teacherRemark: {
    type: DataTypes.TEXT,
  },
  isPublished: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
}, {
  timestamps: true,
  indexes: [
    {
      fields: ['studentId', 'termId', 'sessionId']
    }
  ]
});

module.exports = Result;
