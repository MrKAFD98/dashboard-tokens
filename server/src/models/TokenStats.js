const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const TokenStats = sequelize.define('TokenStats', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  totalSupply: {
    type: DataTypes.DECIMAL(36, 18),
    defaultValue: 0,
  },
  totalMinted: {
    type: DataTypes.DECIMAL(36, 18),
    defaultValue: 0,
  },
  totalBurned: {
    type: DataTypes.DECIMAL(36, 18),
    defaultValue: 0,
  },
  mintCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  burnCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  lastUpdated: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'token_stats',
  timestamps: true,
});

module.exports = TokenStats;