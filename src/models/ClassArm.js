const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ClassArm = sequelize.define('ClassArm', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
}, {
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['name', 'classId']
    }
  ]
});

module.exports = ClassArm;
