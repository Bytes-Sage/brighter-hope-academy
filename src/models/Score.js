const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Score = sequelize.define('Score', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  firstCA: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
    validate: { min: 0, max: 10 },
  },
  secondCA: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
    validate: { min: 0, max: 10 },
  },
  assignment: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
    validate: { min: 0, max: 10 },
  },
  exam: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
    validate: { min: 0, max: 70 },
  },
  total: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
    validate: { min: 0, max: 100 },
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
    },
    {
      fields: ['subjectId', 'classId', 'termId']
    }
  ]
});

module.exports = Score;
