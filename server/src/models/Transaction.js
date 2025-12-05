const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Transaction = sequelize.define('Transaction', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  transactionHash: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  type: {
    type: DataTypes.ENUM('mint', 'burn'),
    allowNull: false,
  },
  fromAddress: {
    type: DataTypes.STRING,
    allowNull: true, // Peut être null pour le mint
  },
  toAddress: {
    type: DataTypes.STRING,
    allowNull: true, // Peut être null pour le burn
  },
  amount: {
    type: DataTypes.DECIMAL(36, 18), // Supporte les grands nombres avec 18 décimales
    allowNull: false,
  },
  reason: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  blockNumber: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  timestamp: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('pending', 'confirmed', 'failed'),
    defaultValue: 'pending',
  },
}, {
  tableName: 'transactions',
  timestamps: true,
});

module.exports = Transaction;