const { DataTypes } = require('sequelize');
const db = require('../config/db.js');

const User = db.define('User', {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  }
}, {
  freezeTableName: true
});

module.exports = User;