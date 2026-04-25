const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

// Tracks last sequence per entity+location+department combo
const DocumentIdSequence = sequelize.define('DocumentIdSequence', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  entity_id: { type: DataTypes.UUID, allowNull: false },
  location_id: { type: DataTypes.UUID, allowNull: false },
  department_id: { type: DataTypes.UUID, allowNull: false },
  last_sequence: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
}, {
  tableName: 'document_id_sequences',
  underscored: true,
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = DocumentIdSequence;
