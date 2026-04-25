const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const DocumentTag = sequelize.define('DocumentTag', {
  document_id: { type: DataTypes.UUID, primaryKey: true },
  tag_id: { type: DataTypes.UUID, primaryKey: true },
}, {
  tableName: 'document_tags',
  underscored: true,
  timestamps: false,
});

module.exports = DocumentTag;
