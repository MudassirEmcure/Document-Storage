const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const AuditLog = sequelize.define('AuditLog', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  user_id: { type: DataTypes.UUID },
  document_id: { type: DataTypes.UUID },
  action: { type: DataTypes.ENUM('UPLOAD', 'VIEW', 'DOWNLOAD', 'SEARCH', 'DELETE'), allowNull: false },
  metadata: { type: DataTypes.JSONB },
}, {
  tableName: 'audit_logs',
  underscored: true,
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});

module.exports = AuditLog;
